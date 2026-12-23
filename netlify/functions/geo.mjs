// /api/geo — tells the page which country the visitor is in (Netlify geolocation), so region.js can show
// the UAE version to visitors in the UAE and the India version to everyone else. Nothing is stored or logged.
export default async (req, context) => {
  const country = (context && context.geo && context.geo.country && context.geo.country.code) || '';
  return new Response(JSON.stringify({ country }), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store', 'Vary': '*' },
  });
};
export const config = { path: '/api/geo' };
