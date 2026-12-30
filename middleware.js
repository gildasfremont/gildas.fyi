// poof.gildas.fyi sert la page poof à sa racine : « / » est /poof, « /videos » est /poof/videos.
// Une réécriture de vercel.json sur « / » ne s'applique jamais : Vercel sert d'abord index.html, qui existe.
// Le middleware, lui, passe avant les fichiers. Sur ce domaine, les anciennes adresses en /poof renvoient
// à l'adresse sans /poof (Gildas, 2026-12-09) ; les fichiers (/poof/poof.css, les vidéos) restent servis tels quels.
export const config = { matcher: ['/famille', '/famille/:path*', '/(.*%.*)', '/', '/videos', '/videos/', '/poof', '/poof/', '/poof/videos', '/poof/videos/'] };

const PAGES = { '/': '/poof', '/videos': '/poof/videos', '/videos/': '/poof/videos' };

export default function middleware(request) {
  const url = new URL(request.url);
  const chemin = decode(url.pathname);
  if (chemin === null) return new Response('Adresse illisible', { status: 400 });
  if (/^[\\/]+famille([\\/]|$)/i.test(chemin)) return famille(request, url);
  if (url.hostname !== 'poof.gildas.fyi' || url.pathname.includes('%')) return;
  if (url.pathname.startsWith('/poof')) {
    const propre = new URL(request.url);
    propre.pathname = url.pathname.slice(5).replace(/\/$/, '') || '/';
    return Response.redirect(propre.toString(), 308);
  }
  return new Response(null, { headers: { 'x-middleware-rewrite': new URL(PAGES[url.pathname], url).toString() } });
}

// Tout /famille (pages, images, scripts) demande un mot de passe, lu dans la variable FAMILLE_MOT_DE_PASSE de Vercel.
// Sans cette variable, rien ne s'ouvre. Majuscules et espaces ne comptent pas : un téléphone en ajoute tout seul.
// Le cookie est une empreinte du mot de passe : changer le mot de passe ferme tous les appareils.
const COOKIE_JOURS = 365;

// Vercel sert /%66amille comme /famille, mais compare les adresses du matcher sans les décoder. D'où '/(.*%.*)' dans
// le matcher, et ce décodage : sans eux, une adresse encodée ouvre les pages sans mot de passe (scripts/porte.sh).
function decode(chemin) {
  try {
    for (let i = 0; i < 5 && chemin.includes('%'); i++) chemin = decodeURIComponent(chemin);
    return chemin.includes('%') ? null : chemin;
  } catch { return null; }
}

async function empreinte(motDePasse) {
  const octets = (texte) => new TextEncoder().encode(texte);
  const cle = await crypto.subtle.importKey('raw', octets(motDePasse.toLowerCase().replace(/\s/g, '')), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', cle, octets('gildas.fyi/famille'));
  return [...new Uint8Array(signature)].map((o) => o.toString(16).padStart(2, '0')).join('');
}

async function famille(request, url) {
  const prive = { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' };
  const motDePasse = (process.env.FAMILLE_MOT_DE_PASSE || '').trim();
  if (!motDePasse) return porte(503, "Cette partie du site n'est pas encore ouverte.", prive, false);
  const attendu = await empreinte(motDePasse);

  if (request.method === 'POST') {
    const saisi = String((await request.formData().catch(() => new FormData())).get('mot') || '');
    if (!saisi.trim() || (await empreinte(saisi)) !== attendu) return porte(401, "Ce n'est pas le bon mot de passe.", prive);
    return new Response(null, { status: 303, headers: { ...prive, location: url.origin + url.pathname,
      'set-cookie': `famille=${attendu}; Path=/famille; Max-Age=${COOKIE_JOURS * 86400}; HttpOnly; Secure; SameSite=Lax` } });
  }

  const cookie = (request.headers.get('cookie') || '').match(/(?:^|;\s*)famille=([0-9a-f]+)/)?.[1];
  if (cookie !== attendu) return porte(401, '', prive);
  if (/^\/famille\/?$/.test(url.pathname)) return new Response(null, { status: 302, headers: { ...prive, location: url.origin + '/famille/chambre' } });
  return new Response(null, { headers: { ...prive, 'x-middleware-next': '1' } });
}

function porte(status, message, entetes, formulaire = true) {
  return new Response(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Famille</title><style>
:root{color-scheme:light dark}*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;padding:20px;font:17px/1.5 system-ui,sans-serif;background:light-dark(#fff,#15211a);color:light-dark(#1f2a24,#f1efe6)}
main{width:min(100%,340px)}h1{font-size:36px;line-height:1.1;margin:0 0 20px}label{display:block;font-weight:600;margin-bottom:6px}p{margin:12px 0 0;color:light-dark(#c4331f,#ff8a72)}
input,button{width:100%;min-height:48px;font:inherit;border-radius:10px}input{padding:0 14px;border:2px solid light-dark(#7a857e,#7f8f84);background:transparent;color:inherit}
button{margin-top:14px;border:0;background:#2f6b45;color:#fff;font-weight:700;cursor:pointer}:focus-visible{outline:3px solid light-dark(#2f6b45,#8fc7a4);outline-offset:3px}</style></head>
<body><main><h1>Famille</h1>${formulaire ? '<form method="post"><label for="mot">Mot de passe</label><input id="mot" name="mot" type="password" autocomplete="current-password" autocapitalize="none" required autofocus><button>Entrer</button></form>' : ''}${message ? `<p role="alert">${message}</p>` : ''}</main></body></html>`,
    { status, headers: { ...entetes, 'content-type': 'text/html; charset=utf-8' } });
}
