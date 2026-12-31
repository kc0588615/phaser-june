// What a part answers itself, in place of a server, in a tab whose requests it holds (`Fetch.enable`).
const PIXEL = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
/** The photos: a part that opens many pages answers them with `answerPixel`, so a run doesn't load every animal's. */
export const WIKIMEDIA = { urlPattern: 'https://*.wikimedia.org/*' };

const answer = (page, requestId, headers, body) => page('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: Object.entries(headers).map(([name, value]) => ({ name, value })), body });

export const answerJson = (page, requestId, json) => answer(page, requestId, { 'content-type': 'application/json' }, Buffer.from(JSON.stringify(json)).toString('base64'));
/** A photo of one pixel. Fails only when the page has gone meanwhile, so that is let go. */
export const answerPixel = (page, requestId) => answer(page, requestId, { 'content-type': 'image/png', 'access-control-allow-origin': '*' }, PIXEL).catch(() => {});
