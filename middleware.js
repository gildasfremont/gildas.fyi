// poof.gildas.fyi sert la page poof (/poof/). Une réécriture de vercel.json sur « / » ne s'applique jamais :
// Vercel sert d'abord index.html, qui existe. Le middleware, lui, passe avant les fichiers.
export const config = { matcher: '/' };

export default function middleware(request) {
  const url = new URL(request.url);
  if (url.hostname === 'poof.gildas.fyi') {
    return new Response(null, { headers: { 'x-middleware-rewrite': new URL('/poof', url).toString() } });
  }
}
