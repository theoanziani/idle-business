// Build sans dépendance : copie src/ dans dist/, insère les partiels, remplace les constantes de config.js.
import { readFileSync as read, writeFileSync as write, mkdirSync, rmSync, cpSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import config from './src/assets/config.js';

const SRC = 'src', DIST = 'dist';
const partial = n => read(`${SRC}/partials/${n}.html`, 'utf8').trim();
const attr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const subst = (s, vars) => s.replace(/\{\{(\w+)\}\}/g, (m, k) => k in vars ? vars[k] : (console.warn(`! {{${k}}} inconnu`), m));

// Espaces insécables de la typographie française dans le texte (hors balises, scripts et styles).
const typo = h => h.replace(/(<(script|style)[\s\S]*?<\/\2>)|(<[^>]*>)|([^<]+)/g, (m, block, _, tag, text) =>
  text ? text.replace(/[  ]([?!:;»])/g, ' $1').replace(/« /g, '« ') : m);

// FAQPage JSON-LD généré à partir des questions affichées.
const faqLd = h => {
  const qa = [...h.matchAll(/<div class="card faq[^"]*"><button[^>]*><span>([\s\S]*?)<\/span>[\s\S]*?<div class="ans"[^>]*><p>([\s\S]*?)<\/p>/g)];
  const strip = s => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: qa.map(([, q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) })}</script>`;
};

const head = partial('head');
const themeJs = head.match(/<script>([\s\S]*?)<\/script>/)[1];
const THEME_HASH = 'sha256-' + createHash('sha256').update(themeJs).digest('base64');

rmSync(DIST, { recursive: true, force: true });
cpSync(SRC, DIST, { recursive: true, filter: p => !/(partials|pages|config\.js)$/.test(p) });

const vars = { ...config, THEME_HASH };
for (const f of readdirSync(`${SRC}/pages`)) {
  let h = read(`${SRC}/pages/${f}`, 'utf8');
  const name = f.replace(/\.html$/, '');
  const PATH = name === 'index' ? '/' : '/' + name;
  const TITLE = attr(h.match(/<title>([^<]*)<\/title>/)[1]), DESC = h.match(/<meta name="description" content="([^"]*)"/)[1];
  h = h.replace(/<!-- @(\w[\w-]*) -->/g, (m, n) => n === 'faq-ld' ? m : partial(n));
  h = subst(h, { ...vars, PATH, TITLE, DESC });
  h = typo(h);
  h = h.replace('<!-- @faq-ld -->', () => faqLd(h));
  h = h.replace(/(<nav class="(?:nav|menu)"[\s\S]*?<\/nav>|<nav aria-label="Pied de page"[\s\S]*?<\/nav>)/g, nav => nav.replace(`<a href="${PATH}"`, `<a href="${PATH}" aria-current="page"`));
  write(`${DIST}/${f}`, h);
}
for (const f of ['robots.txt', 'sitemap.xml', '_headers']) write(`${DIST}/${f}`, subst(read(`${DIST}/${f}`, 'utf8'), vars));

const todo = Object.entries(config).filter(([, v]) => String(v).startsWith('TODO'));
if (todo.length) console.warn('À compléter dans src/assets/config.js :', todo.map(([k]) => k).join(', '));
console.log('dist/ prêt.', 'Hash du script de thème :', THEME_HASH);
