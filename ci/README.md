# CI

`.github/workflows/ci.yml` is the only workflow: triggers, order and services.
What each check does lives in its own composite action under
`.github/actions/<check>/action.yml`, so a change to one check touches one file.
Every check still runs on every change, and the image is published only after
all of them pass.

| Check | Action | What it does | Fails when |
|---|---|---|---|
| **Check Syntax** | `check-syntax` | ESLint on the whole repository with `eslint.config.js`, then `tsc -b` (the app and node projects referenced by `tsconfig.json`) | an ESLint error or warning outside `eslint-suppressions.json`, a suppression that no longer occurs, or a type error |
| **Application Tests** | `application-tests` | the whole vitest suite through `ci/vitest` | a test fails or a spec does not load, or a test is skipped, outside `ci/test-exceptions.txt` |
| **Build Application** | `build-application` | builds this commit's image (same Dockerfile as the publish jobs, with `APP_VERSION`) and boots it with its own ENTRYPOINT and CMD and test `VITE_*` values | the container exits, nginx does not serve `/health`, `/` or a client route, a `VITE_*` placeholder is left in the bundle, or the bundle does not carry the version it was built with |
| **Community Boundary Check** | `community-boundary-check` | the community code has no enterprise identifiers | one of the identifiers listed in the action appears |
| **Publish Image** | `publish-image` | pull requests: `pr-<n>`, `sha-<short>` (amd64); pushes: one image per architecture | the build or the push fails |
| **Resolve Version** | `resolve-version` | pushes: the version of this run and what to publish (see Releases) | a release branch is not named `release/X.Y`, or a new candidate is asked for a commit that is not the branch tip; on main, main is not identical to any tested RC, or the final tag exists on another commit |
| **Publish Image Tags** | `publish-image-tags` | `:develop` on develop, `:X.Y.Z-rc.N` on `release/X.Y` | the manifest cannot be created |
| **Publish Release Candidate** | `release-candidate` | `release/X.Y` only: tag `vX.Y.Z-rc.N` and a GitHub prerelease, after the image is published | the release cannot be created |
| **Promote Release** | `promote-release` | merge of `release/X.Y` into main: the last RC image gets `:X.Y.Z` and `:latest` without a rebuild, then tag `vX.Y.Z` and the final GitHub release | the RC image cannot be retagged or the release cannot be created |
| **Release Dry Run** | `release-dry-run` | pull requests into main: rehearses the promotion the merge would run (version, source RC, identical images) and writes it in the run summary, publishing nothing | the merge would not publish a final version: the branch is not `release/X.Y`, main would differ from the last RC, or the final tag exists |
| **Pipeline Status** | `pipeline-status` | **the only required check** | any check above is not green |

Jobs run on `ubuntu-24.04`: `ubuntu-latest` moves (it is 26.04 now).

The image carries the version it was built with in the bundle (`APP_VERSION`,
shown at the foot of the sidebar): `pr-<n>`, `develop-<sha>` or `X.Y.Z-rc.N`.
The `VITE_*` addresses are not build args: the bundle has placeholders that
`docker-entrypoint.sh` replaces when the container starts.

## Releases

Versions follow semver, adapted to the release flow:

- **X** changes when an upgrade needs action from whoever installs (manual
  migration, incompatible API, a new required variable).
- **Y** changes on every regular cut from `develop`.
- **Z** changes only for an urgent fix on a released line.

The flow, with version 1.2.0 as the example:

1. **Every change** reaches `develop` by pull request; Pipeline Status must be green.
2. **Cut:** create `release/1.2` from a green `develop`. This is the only
   manual step that starts a version.
3. **Candidate:** every push on `release/1.2` runs every check and publishes the
   next candidate: `1.2.0-rc.1`, `rc.2`, ... as an image tag, a `v1.2.0-rc.N` tag
   and a GitHub prerelease. `:latest` does not move. A candidate is never a final
   version.
4. **Fixes** reach `release/1.2` by pull request (only fixes, nothing new), and
   the same fix goes to `develop`. Each merge is a new candidate.
5. **Release:** a pull request `release/1.2 -> main`, approved and merged by an
   admin, with any merge method. Before the merge, **Release Dry Run** shows on
   the pull request what the merge will publish and fails if it would not
   publish a final version. **main is the only trigger of a final version:**
   main must be identical to the last candidate of the version, and that
   candidate's image is promoted, without a rebuild, to `1.2.0` and `:latest`, with the `v1.2.0` tag
   and the final GitHub release. If main matches no candidate, matches an
   older candidate than the last one, or `v1.2.0` exists on another commit,
   nothing is published. A promotion that failed
   halfway is completed by re-running it.
6. **Urgent fix** after `1.2.0`: a pull request on `release/1.2` publishes
   `1.2.1-rc.1`, and its merge into main publishes `1.2.1`. What `develop` got
   since the cut does not go with it.

Nobody creates a version or publishes by hand: tags are created only by this
workflow, and a tag pushed by hand publishes nothing. Anything on main that is
not identical to a tested candidate (`develop`, a feature branch, a direct
push) fails Resolve Version and publishes nothing.

Only the tip of a release branch gets a new candidate. Re-running a push that
already has a candidate rebuilds and publishes nothing, so the image behind a
candidate number never changes; re-running an older push without one fails.
Only the newest line reaches main: once `1.3.0` exists, `1.2.x` candidates can
still be built but not released. Release notes start at the highest final
version below the one published. The final image keeps the candidate's version label inside
(`1.2.0-rc.3`), and the app shows that version too: changing it would make a different image. The final version is
in the image tags, the index annotation and the git tag.

Protection: `develop`, `release/**` and `main` require Pipeline Status and one
approval, and only admins can merge. `v*` tags cannot be moved or deleted.

## Known debt

- **Lint:** `eslint-suppressions.json` (ESLint bulk suppressions), pruned on
  04/12/2026 from `develop` (6ae420c) and matched on 06/12/2026 to the 1.2 release
  line (bf8f637): 1,007 errors in 285 files, one count per
  file and rule. A file that goes above its count for a rule fails, showing every
  error of that rule in the file; one that goes below fails too ("suppressions
  left that do not occur anymore"), so a fix lowers the count in the same change:
  `npx eslint . --prune-suppressions`.
- **Tests:** `ci/test-exceptions.txt`, one line per file or test with class,
  owner and reason. The owner reviews it at every release cut; deleting a line
  puts the target back.

## Running locally

```
npm ci && npx eslint . --max-warnings=0 && npx tsc -b
ci/vitest
docker build --build-arg APP_VERSION=local -t evo-frontend-smoke:ci . && \
  docker run --rm -p 13080:80 -e VITE_API_URL=http://localhost:3000 evo-frontend-smoke:ci
```
