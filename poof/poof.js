// poof : la liste des plans et leur affichage, communs à /poof (les trois premiers) et /poof/videos (tous).
// Chaque plan est une vidéo en trois vues (original, détouré, effacé), fabriquée par poof/site.py du dépôt
// gildasfremont/poof (seul chemin des vidéos du site, l'effacé reconstruit par camera_suivie) : <id>_h.mp4 côte à côte,
// <id>_v.mp4 en colonne pour les téléphones, et leur première image (<id>_h.jpg, <id>_v.jpg) pour l'attente.
const POOF_VIDEOS = "/poof/videos/";
// Sur poof.gildas.fyi, les pages sont à la racine (« / », « /videos ») : les liens perdent leur /poof (middleware.js).
const POOF_RACINE = location.hostname === "poof.gildas.fyi" ? "" : "/poof";
const poofLien = (h) => (h.startsWith("/poof") ? POOF_RACINE + h.slice(5) || "/" : h);
document.querySelectorAll('a[href^="/poof"]').forEach((a) => a.setAttribute("href", poofLien(a.getAttribute("href"))));
// pourquoi : ce que montre le plan ; plus affiché (Gildas, 2026-12-09), il reste la description de la vidéo pour les lecteurs d'écran.
const POOF_PLANS = [
  // Dans l'ordre choisi par Gildas (2026-12-09, DECISIONS.md) : les trois premiers sont ceux de /poof. Que des prises de vue drone.
  { id: "pre-monte", pexels: 13595914,
    pourquoi: "<b>Le drone monte à la verticale du pilote</b> : lui et son ombre partent, l'herbe reste d'un seul tenant." },
  { id: "jungle", pexels: 15953001,
    pourquoi: "<b>Une silhouette minuscule</b> sur un sentier vu d'en haut, entre les branches." },
  { id: "pre-lac", pexels: 13595902,
    pourquoi: "<b>Le drone tourne autour du pilote</b> : le décor derrière lui change à chaque image." },
  { id: "heliport", pexels: 31410462,
    pourquoi: "<b>Une ombre nette sur du béton peint</b> : le pilote part avec son ombre, les lignes jaunes continuent sous lui." },
  { id: "barrage", pexels: 10577105,
    pourquoi: "<b>Deux personnes penchées sur une rambarde</b>, en plein soleil : la rambarde et l'herbe repassent derrière elles, leur matériel reste au sol." },
  { id: "crete", pexels: 3025612,
    pourquoi: "<b>Le drone décolle au milieu de l'équipe</b> : trois personnes et leurs ombres quittent la roche, le sac posé à leurs pieds reste." },
  { id: "falaise", pexels: 3025626,
    pourquoi: "<b>Un décor que la caméra ne voit jamais</b> : le drone recule, et plus de la moitié de ce que cachaient les deux personnes n'apparaît sur aucune image. Le sable et la roche y sont inventés." },
  { id: "route", pexels: 30694120,
    pourquoi: "<b>Le pilote adossé à sa voiture</b> : il part, la voiture reste entière pendant que le drone s'élève." },
];

function poofPlans(zone, { combien = POOF_PLANS.length, lien = null } = {}) {
  const etroit = matchMedia("(max-width: 640px)");
  const sens = () => (etroit.matches ? "_v" : "_h");
  const videos = [];
  for (const p of POOF_PLANS.slice(0, combien)) {
    const plan = document.createElement("article");
    plan.className = "plan";
    plan.id = p.id;
    const vues = `<div class="vues">
        <video muted loop playsinline preload="none" poster="${POOF_VIDEOS}${p.id}${sens()}.jpg" aria-label="${p.pourquoi.replace(/<[^>]+>/g, "")} En trois étapes : prise, détourage, rendu."></video>
        <span class="etiq e1">Prise</span><span class="etiq e2">Détourage</span><span class="etiq e3">Rendu</span>
      </div>`;
    plan.innerHTML = lien ? `<a href="${poofLien(lien)}#${p.id}">${vues}</a>` : vues;
    zone.appendChild(plan);
    const v = plan.querySelector("video");
    v.dataset.id = p.id;
    videos.push(v);
  }
  // Chaque vidéo se charge et joue quand elle arrive à l'écran, et s'arrête quand elle en sort.
  const voir = new IntersectionObserver((entrees) => {
    for (const e of entrees) {
      const v = e.target;
      if (e.isIntersecting) {
        if (!v.src) v.src = POOF_VIDEOS + v.dataset.id + sens() + ".mp4";
        v.play().catch(() => {});
      } else v.pause();
    }
  }, { rootMargin: "200px 0px" });
  videos.forEach((v) => voir.observe(v));
  etroit.addEventListener("change", () => {
    for (const v of videos) {
      v.poster = POOF_VIDEOS + v.dataset.id + sens() + ".jpg";
      if (v.src) { v.src = POOF_VIDEOS + v.dataset.id + sens() + ".mp4"; v.play().catch(() => {}); }
    }
  });
}
