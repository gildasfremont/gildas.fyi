#!/usr/bin/env python3
"""Le sitemap, tiré des pages : rien à tenir à la main.

    python3 scripts/sitemap.py            refait sitemap.xml
    python3 scripts/sitemap.py --indexnow signale toutes les pages aux moteurs IndexNow (Bing…), site en ligne
    python3 scripts/sitemap.py --verifie  vérifie seulement ; 1 si sitemap.xml n'est plus à jour,
                                          ou si llms.txt oublie une page en français

Chaque page publiée porte son adresse dans <link rel="canonical"> : c'est elle qui entre au sitemap. Une page
française et sa version anglaise (/en devant la même adresse) se déclarent l'une l'autre, l'anglais par défaut,
comme dans les pages. La date est celle du dernier commit qui a touché la page. Une page sans adresse canonique
(poof, servie sur son propre domaine) n'y entre pas.

llms.txt reste écrit à la main ; le script vérifie seulement qu'il cite chaque page française (article, portfolio).
"""
import re
import subprocess
import sys
from pathlib import Path

SITE = "https://gildas.fyi"
RACINE = Path(__file__).resolve().parent.parent
IGNORE = {".git", "node_modules", "context"}


def pages():
    """{adresse sans le domaine : fichier}"""
    trouvees = {}
    for f in sorted(RACINE.glob("**/*.html")):
        if IGNORE & set(f.relative_to(RACINE).parts):
            continue
        m = re.search(r'<link rel="canonical" href="%s([^"]*)"' % re.escape(SITE), f.read_text(encoding="utf-8"))
        if m:
            trouvees[m.group(1) or "/"] = f
    return trouvees


def date(fichier):
    return subprocess.run(["git", "log", "-1", "--format=%cs", "--", str(fichier)],
                          cwd=RACINE, capture_output=True, text=True).stdout.strip()


def langues(adresse, toutes):
    """(fr, en) de la paire à laquelle l'adresse appartient, ou None si elle est seule."""
    if adresse == "/en/" or adresse.startswith("/en/"):
        fr, en = ("/" if adresse == "/en/" else adresse[3:]), adresse
    else:
        fr, en = adresse, ("/en/" if adresse == "/" else "/en" + adresse)
    return (fr, en) if fr in toutes and en in toutes else None


def ordre(adresse):
    anglais = adresse.startswith("/en/")
    base = adresse[3:] if anglais and adresse != "/en/" else ("/" if anglais else adresse)
    rang = 0 if base == "/" else 1 if base.startswith("/portfolio") else 2 if base.startswith("/experimental") else 3
    return (rang, base, anglais)


def sitemap():
    toutes = pages()
    lignes = ['<?xml version="1.0" encoding="UTF-8"?>',
              '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
              '        xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for adresse in sorted(toutes, key=ordre):
        lignes += ["  <url>", f"    <loc>{SITE}{adresse}</loc>"]
        paire = langues(adresse, toutes)
        if paire:
            fr, en = paire
            lignes += [f'    <xhtml:link rel="alternate" hreflang="fr" href="{SITE}{fr}"/>',
                       f'    <xhtml:link rel="alternate" hreflang="en" href="{SITE}{en}"/>',
                       f'    <xhtml:link rel="alternate" hreflang="x-default" href="{SITE}{en}"/>']
        jour = date(toutes[adresse])
        if jour:
            lignes.append(f"    <lastmod>{jour}</lastmod>")
        lignes.append("  </url>")
    lignes.append("</urlset>")
    return "\n".join(lignes) + "\n", toutes


def oublis_llms(toutes):
    cites = set(re.findall(r"https://gildas\.fyi(/[^\s)]*)", (RACINE / "llms.txt").read_text(encoding="utf-8")))
    cites = {c.rstrip(".,;") for c in cites}
    # Les projets expérimentaux y sont par leur dossier Markdown ; les listes et l'accueil, par leur contenu.
    return [a for a in sorted(toutes, key=ordre)
            if not a.startswith("/en/") and not a.startswith("/experimental") and a not in ("/", "/articles") and a not in cites]


def indexnow():
    """Signale toutes les pages du sitemap aux moteurs qui suivent IndexNow (Bing, Yandex, Seznam…), une fois le
    site en ligne. La clé est le fichier `<32 caractères hexadécimaux>.txt` à la racine, qui contient la même chose."""
    import json
    import urllib.request
    cle = next(p.stem for p in RACINE.glob("*.txt") if re.fullmatch(r"[0-9a-f]{32}", p.stem))
    adresses = re.findall(r"<loc>([^<]+)</loc>", (RACINE / "sitemap.xml").read_text(encoding="utf-8"))
    hote = SITE.split("//")[1]
    corps = json.dumps({"host": hote, "key": cle, "keyLocation": f"{SITE}/{cle}.txt", "urlList": adresses}).encode()
    requete = urllib.request.Request("https://api.indexnow.org/indexnow", data=corps,
                                     headers={"Content-Type": "application/json; charset=utf-8"})
    with urllib.request.urlopen(requete) as reponse:
        print(f"IndexNow : {len(adresses)} pages signalées ({reponse.status}).")


def main():
    if "--indexnow" in sys.argv:
        return indexnow()
    contenu, toutes = sitemap()
    chemin = RACINE / "sitemap.xml"
    perime = chemin.read_text(encoding="utf-8") != contenu
    oublis = oublis_llms(toutes)
    if "--verifie" in sys.argv:
        if perime:
            print("sitemap.xml n'est plus à jour → python3 scripts/sitemap.py")
        if oublis:
            print("llms.txt ne cite pas : " + ", ".join(oublis))
        if not perime and not oublis:
            print("À jour.")
        return 1 if perime or oublis else 0
    if perime:
        chemin.write_text(contenu, encoding="utf-8")
    print(f"sitemap.xml : {len(toutes)} pages" + (", refait." if perime else ", déjà à jour."))
    if oublis:
        print("llms.txt ne cite pas encore : " + ", ".join(oublis))
    return 0


if __name__ == "__main__":
    sys.exit(main())
