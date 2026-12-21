// Recopie le pied de page de partage/ dans toutes les pages du site.
// La langue vient du <html lang> de chaque page : pied.fr.html pour "fr", pied.en.html pour "en".
//
//   node partager.mjs             met à jour les pages
//   node partager.mjs --verifier  dit seulement quelles pages ont un pied différent (code 1 s'il y en a)
//
// Une page sans <footer id="contact"> n'est pas touchée.

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const racine = new URL('.', import.meta.url).pathname;
const verifier = process.argv.includes('--verifier');
const ecartes = new Set(['node_modules', 'partage', '.git', '.claude', '.vercel', 'context']);

const pieds = {
  fr: readFileSync(join(racine, 'partage/pied.fr.html'), 'utf8').trimEnd(),
  en: readFileSync(join(racine, 'partage/pied.en.html'), 'utf8').trimEnd(),
};

function pages(dossier) {
  return readdirSync(dossier).flatMap((nom) => {
    if (ecartes.has(nom)) return [];
    const chemin = join(dossier, nom);
    if (statSync(chemin).isDirectory()) return pages(chemin);
    return nom.endsWith('.html') ? [chemin] : [];
  });
}

const pied = /^[ \t]*<footer id="contact"[\s\S]*?<\/footer>/m;
const aRevoir = [];
let changees = 0;

for (const chemin of pages(racine)) {
  const html = readFileSync(chemin, 'utf8');
  if (!pied.test(html)) continue;
  const nom = relative(racine, chemin);
  const langue = html.match(/<html lang="(\w+)"/)?.[1];
  if (!pieds[langue]) {
    aRevoir.push(`${nom} : langue inconnue (${langue})`);
    continue;
  }
  const neuf = html.replace(pied, pieds[langue]);
  if (neuf === html) continue;
  if (verifier) aRevoir.push(`${nom} : pied ${langue} différent de partage/pied.${langue}.html`);
  else {
    writeFileSync(chemin, neuf);
    changees++;
  }
}

aRevoir.forEach((ligne) => console.log(ligne));
if (verifier) {
  console.log(aRevoir.length ? `${aRevoir.length} page(s) à remettre en phase : node partager.mjs` : 'Tous les pieds de page sont en phase.');
  process.exit(aRevoir.length ? 1 : 0);
}
console.log(`${changees} page(s) mises à jour.`);
