import { json, type RequestEvent } from '@sveltejs/kit';

type JsonLike = unknown;

function serialize(value: JsonLike): JsonLike {
  if (typeof value === 'bigint') {
    return value.toString();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Array.isArray(value)) {
    return value.map(serialize);
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, childValue]) => [key, serialize(childValue)])
    );
  }

  return value;
}

export function ok<T>(data: T, init?: ResponseInit) {
  return json({ success: true, data: serialize(data) }, init);
}

export function created<T>(data: T) {
  return ok(data, { status: 201 });
}

export function fail(message: string, status = 400, details?: unknown) {
  return json({ success: false, error: { message, details: serialize(details) } }, { status });
}

export async function readJson(event: RequestEvent) {
  try {
    return await event.request.json();
  } catch {
    return undefined;
  }
}
