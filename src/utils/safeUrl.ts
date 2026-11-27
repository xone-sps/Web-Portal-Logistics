/**
 * Returns the given URL only if it uses a safe, non-executable scheme.
 *
 * Server-provided URLs (e.g. news/promotion links from the API) are rendered
 * into `:href` bindings. Without validation a stored value like
 * `javascript:alert(document.cookie)` would execute on click (DOM XSS).
 * This allow-lists http(s)/mailto/tel and rejects everything else.
 *
 * @param url Untrusted URL string (may be null/undefined).
 * @returns The URL if safe, otherwise `undefined` (so the binding renders nothing).
 */
const SAFE_SCHEMES = ['http:', 'https:', 'mailto:', 'tel:'];

export function safeUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;

  const trimmed = url.trim();

  // Allow protocol-relative ("//host") and site-relative ("/path", "./", "../") URLs.
  if (trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
    // Block protocol-relative URLs that could point off-origin only if desired;
    // here we keep them, as they inherit the current (https) scheme.
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed, window.location.origin);
    return SAFE_SCHEMES.includes(parsed.protocol) ? trimmed : undefined;
  } catch {
    return undefined;
  }
}
