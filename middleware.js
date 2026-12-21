// poof.gildas.fyi sert la page poof à sa racine : « / » est /poof, « /videos » est /poof/videos.
// Une réécriture de vercel.json sur « / » ne s'applique jamais : Vercel sert d'abord index.html, qui existe.
// Le middleware, lui, passe avant les fichiers. Sur ce domaine, les anciennes adresses en /poof renvoient
// à l'adresse sans /poof (Gildas, 2026-12-09) ; les fichiers (/poof/poof.css, les vidéos) restent servis tels quels.
export const config = { matcher: ['/', '/videos', '/videos/', '/poof', '/poof/', '/poof/videos', '/poof/videos/'] };

const PAGES = { '/': '/poof', '/videos': '/poof/videos', '/videos/': '/poof/videos' };

export default function middleware(request) {
  const url = new URL(request.url);
  if (url.hostname !== 'poof.gildas.fyi') return;
  if (url.pathname.startsWith('/poof')) {
    const propre = new URL(request.url);
    propre.pathname = url.pathname.slice(5).replace(/\/$/, '') || '/';
    return Response.redirect(propre.toString(), 308);
  }
  return new Response(null, { headers: { 'x-middleware-rewrite': new URL(PAGES[url.pathname], url).toString() } });
}
