/** A parameter of the page's address; null when it isn't there, or on the server. */
export const urlParam = (name: string): string | null => (typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get(name));
