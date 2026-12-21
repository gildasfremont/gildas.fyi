# Site personnel — Gildas Frémont

Palier : P1 (site personnel ; monter quand plusieurs sessions y travailleront en même temps).

Ce qui demande le Mac : rien d'autre que regarder les pages ; les PDF (Puppeteer) et le texte se font dans le cloud.

## Livrer

Une session fusionne elle-même ses PR sur `main`, au fur et à mesure, sans demander (Gildas, 2026-12-08 : « pour ce site tu peux fusionner au fur et à mesure »). Elle ne demande que ce qui change ce que montre le site ou sa forme : une nouvelle page, une nouvelle adresse, une page retirée ou déplacée. La question porte sur ce qui apparaît sur le site, jamais sur git (branche, PR, fusion), qui reste invisible pour lui (« pas des considérations de git »).

## Structure

- `index.html` — version française
- `en/index.html` — version anglaise (tout l'anglais vit sous `/en/`)
- `style.css` — styles partagés
- `generate-pdf.mjs` — script de génération des PDF via Puppeteer
- `partage/pied.fr.html`, `partage/pied.en.html` — le pied de page, écrit une seule fois par langue
- `partager.mjs` — recopie ce pied dans chaque page, selon son `<html lang>`

## Règles de mise à jour du contenu

Quand le contenu textuel change (expériences, paragraphes, sections) :

1. **Traduction** : toujours reporter le changement dans les deux fichiers (`index.html` et `en/index.html`). Le contenu doit rester synchronisé.
2. **PDF** : regénérer les deux PDF après chaque modification de contenu visible. Le script `generate-pdf.mjs` s'en charge :
   ```
   node generate-pdf.mjs
   ```
   Le serveur local doit tourner (`npx serve`) pour que le script fonctionne. Il clique le toggle contact pour révéler les infos avant impression.
3. **Pied de page** : ne jamais modifier le pied d'une page à la main. Modifier `partage/pied.fr.html` et `partage/pied.en.html` (les deux, comme pour la traduction), puis lancer :
   ```
   node partager.mjs
   ```
   `node partager.mjs --verifier` dit quelles pages ont un pied qui a divergé. Une nouvelle page reçoit le pied si elle a un `<footer id="contact">` : y mettre n'importe quel pied puis lancer le script. La langue vient du `<html lang>` de la page, pas de son dossier (les articles anglais sont dans `articles/*-en.html`).
4. **Anti-spam** : les contacts (email, téléphone) sont obfusqués dans le HTML via `data-*` et révélés par JS au clic. Ne jamais mettre l'email ou le téléphone en clair dans le HTML.

## Robots et LLM

Après tout ajout, retrait ou changement de page : `python3 scripts/sitemap.py`, commité avec la page. Il refait `sitemap.xml` à partir des liens canoniques des pages et dit si `llms.txt` (écrit à la main) oublie une page française ; `--verifie` vérifie seulement.
