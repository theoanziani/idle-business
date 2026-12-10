# Site Noviz

Site statique (HTML, CSS, JS natifs, sans dépendance). Source dans `src/`, build dans `dist/`.

- Build : `node build.mjs` (Node 18+). Insère les partiels (`src/partials`), remplace les `{{CONSTANTES}}` de `src/assets/config.js`, ajoute les espaces insécables, génère le JSON-LD `FAQPage` à partir des questions affichées et le hash CSP du script de thème.
- Cloudflare Pages : dossier racine `noviz-site`, commande `node build.mjs`, sortie `dist`. Aucune variable secrète.

## À compléter (`src/assets/config.js`)
Le build liste les valeurs encore en `TODO` : `WEB3FORMS_KEY`, `SIRET`, `SITE_URL`, `DEMO_BRIN_URL`.
Capture de la démo Brin : ajouter `src/assets/demo-brin.webp` et décommenter la balise `<img>` dans `src/pages/index.html`.
