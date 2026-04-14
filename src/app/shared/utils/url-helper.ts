const TRAILING_SLASHES: RegExp = /\/+$/;
const LEADING_SLASHES: RegExp = /^\/+/;

export function joinUrl(baseUrl: string, path: string): string {
  const base: string = (baseUrl ?? '').replace(TRAILING_SLASHES, '');
  const normalizedPath: string = (path ?? '').replace(LEADING_SLASHES, '');

  if (!base) return `/${normalizedPath}`;
  if (!normalizedPath) return base;

  return `${base}/${normalizedPath}`;
}

export function buildUrl(baseUrl: string, ...segments: Array<string | null | undefined>): string {
  const tail: string = segments.filter((s): s is string => !!s).join('/');
  return tail ? joinUrl(baseUrl, tail) : baseUrl;
}
