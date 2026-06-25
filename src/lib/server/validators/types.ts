export type ValidationResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

export function valid<T>(value: T): ValidationResult<T> {
  return { ok: true, value };
}

export function invalid(errors: string[]): ValidationResult<never> {
  return { ok: false, errors };
}

export function requiredString(body: Record<string, unknown>, key: string, errors: string[]) {
  const value = body[key];
  if (typeof value !== 'string' || value.trim().length === 0) {
    errors.push(`${key} is required`);
    return '';
  }
  return value.trim();
}

export function optionalString(body: Record<string, unknown>, key: string) {
  const value = body[key];
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

export function optionalBoolean(body: Record<string, unknown>, key: string) {
  const value = body[key];
  return typeof value === 'boolean' ? value : undefined;
}

export function asBody(input: unknown): Record<string, unknown> {
  return input && typeof input === 'object' && !Array.isArray(input)
    ? (input as Record<string, unknown>)
    : {};
}
