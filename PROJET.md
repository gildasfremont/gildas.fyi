# Site personnel — Gildas Frémont

Palier : P1 (site personnel ; monter quand plusieurs sessions y travailleront en même temps).

Ce qui demande le Mac : rien d'autre que regarder les pages ; les PDF (Puppeteer) et le texte se font dans le cloud.

## Livrer

Une session fusionne elle-même ses PR sur `main`, au fur et à mesure, sans demander (Gildas, 2026-12-08 : « pour ce site tu peux fusionner au fur et à mesure »). Elle ne demande que ce qui change ce que montre le site ou sa forme : une nouvelle page, une nouvelle adresse, une page retirée ou déplacée. La question porte sur ce qui apparaît sur le site, jamais sur git (branche, PR, fusion), qui reste invisible pour lui (« pas des considérations de git »).

## Structure

- `index.html` — version française
- `en/index.html` — version anglaise (tout l'anglais vit sous `/en/`)
- `style.css` — styles partagés
- `partage/pied.fr.html`, `partage/pied.en.html` — le pied de page, écrit une seule fois par langue
- `partager.mjs` — recopie ce pied dans chaque page, selon son `<html lang>`

## Règles de mise à jour du contenu

Quand le contenu textuel change (expériences, paragraphes, sections) :

1. **Traduction** : toujours reporter le changement dans les deux fichiers (`index.html` et `en/index.html`). Le contenu doit rester synchronisé.
2. **Pied de page** : ne jamais modifier le pied d'une page à la main. Modifier `partage/pied.fr.html` et `partage/pied.en.html` (les deux, comme pour la traduction), puis lancer :
   ```
   node partager.mjs
   ```
   Le CV n'est plus un PDF du site : ce sont deux Google Docs, un par langue, liés depuis le pied de page. Les anciennes adresses des PDF y redirigent (`vercel.json`).
   `node partager.mjs --verifier` dit quelles pages ont un pied qui a divergé. Une nouvelle page reçoit le pied si elle a un `<footer id="contact">` : y mettre n'importe quel pied puis lancer le script. La langue vient du `<html lang>` de la page, pas de son dossier (les articles anglais sont dans `articles/*-en.html`).
3. **Anti-spam** : les contacts (email, téléphone) sont obfusqués dans le HTML via `data-*` et révélés par JS au clic. Ne jamais mettre l'email ou le téléphone en clair dans le HTML.

## `/famille`, derrière un mot de passe

Tout ce qui est sous `/famille` (pages, images, scripts) demande un mot de passe : `middleware.js` répond avant les fichiers. Le mot de passe est dans la variable `FAMILLE_MOT_DE_PASSE` du projet Vercel `site-perso`, jamais dans le dépôt ; sans elle, rien ne s'ouvre. Majuscules et espaces ne comptent pas. Un appareil reste ouvert 365 jours (`COOKIE_JOURS`) ; changer le mot de passe les ferme tous, au déploiement suivant.

Après tout changement de `middleware.js`, une fois en ligne : `scripts/porte.sh`. Il essaie d'ouvrir `famille/temoin.txt` sans mot de passe par des adresses déguisées, et ne doit trouver aucune fuite.

Une page de famille n'entre au dépôt que s'il est privé (`gh api repos/gildasfremont/gildas.fyi --jq .private` répond `true`) : dans un dépôt public, le mot de passe ne protège rien. Elle n'a ni lien canonique, ni pied de page, ni version anglaise, et n'est citée ni dans `sitemap.xml` ni dans `llms.txt`. Ses notes vont dans un `CLAUDE.md` à côté d'elle, que `.vercelignore` garde hors du site.

## Robots et LLM

Après tout ajout, retrait ou changement de page : `python3 scripts/sitemap.py`, commité avec la page. Il refait `sitemap.xml` à partir des liens canoniques des pages et dit si `llms.txt` (écrit à la main) oublie une page française ; `--verifie` vérifie seulement.
