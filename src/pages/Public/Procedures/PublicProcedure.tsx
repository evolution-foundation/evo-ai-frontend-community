import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { BookOpenCheck, Loader2 } from 'lucide-react';

import ProcedureShowcase from '@/components/procedures/ProcedureShowcase';
import { proceduresService } from '@/services/procedures';
import type { Procedure } from '@/types/procedures';

const pageBackground = { background: 'var(--ambient-backdrop, var(--background))' };

export default function PublicProcedure() {
  const { token } = useParams();
  const [procedure, setProcedure] = useState<Procedure | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!token) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    proceduresService
      .getPublicProcedure(token)
      .then(setProcedure)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    if (procedure?.title) document.title = procedure.title;
  }, [procedure?.title]);

  if (loading) {
    return (
      <main
        className="flex min-h-screen items-center justify-center text-muted-foreground"
        style={pageBackground}
      >
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Carregando procedimento...
      </main>
    );
  }

  if (notFound || !procedure) {
    return (
      <main
        className="flex min-h-screen items-center justify-center px-6 text-center"
        style={pageBackground}
      >
        <div className="max-w-sm rounded-2xl border border-border bg-card p-10 shadow-sm backdrop-blur">
          <BookOpenCheck className="mx-auto mb-4 h-10 w-10 text-muted-foreground/50" />
          <h1 className="text-2xl font-semibold text-foreground">Procedimento indisponivel</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            O link pode ter sido removido, expirado ou arquivado.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-6 md:py-10" style={pageBackground}>
      <div className="mx-auto max-w-5xl">
        <ProcedureShowcase procedure={procedure} variant="public" />
      </div>
    </main>
  );
}
