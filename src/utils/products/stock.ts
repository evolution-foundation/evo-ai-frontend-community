/**
 * Stock quantity rule shared by the product modal, the CSV import and the
 * connector (WooCommerce/Shopify) import.
 *
 * **Keep in sync with `Product` / `ProductVariant` validations** on
 * evo-ai-crm-community (`STOCK_QUANTITY_MAX`). Rails `integer` columns are
 * 4 bytes; larger values would otherwise raise `ActiveModel::RangeError` (500).
 */
export const MAX_STOCK = 2147483647;

export type StockViolation = 'must_be_non_negative' | 'must_be_integer' | 'stock_too_large';

/** Returns the first rule the value breaks, or null when it is valid (or unset). */
export function validateStock(value: number | null | undefined): StockViolation | null {
  if (value == null) return null;
  if (!Number.isFinite(value)) return 'must_be_integer';
  if (value < 0) return 'must_be_non_negative';
  if (!Number.isInteger(value)) return 'must_be_integer';
  if (value > MAX_STOCK) return 'stock_too_large';
  return null;
}
