// @ts-check
/**
 * One-shot migration of the Squidex GitBook docs to Docusaurus.
 *
 * - Reads the original GitBook source folders and SUMMARY.md.
 * - Writes converted pages into ./docs (GitBook directives -> MDX / admonitions).
 * - Copies images from .gitbook/assets and images/ into ./static with URL-safe names.
 * - Generates ./sidebars.js from SUMMARY.md.
 *
 * Idempotent: safe to re-run. It never touches the original source folders.
 */
import fs from 'node:fs';
import path from 'node:path';

// Run from the repo root: `node scripts/migrate-gitbook.mjs`
const ROOT = process.cwd();
const DOCS = path.join(ROOT, 'docs');
const STATIC = path.join(ROOT, 'static');

// Source folders (relative to repo root) whose .md files become docs.
const SOURCE_DIRS = ['01-getting-started', '02-documentation', '04-next'];
const SOURCE_ROOT_FILES = ['README.md'];

// ---------------------------------------------------------------------------
// Asset handling
// ---------------------------------------------------------------------------
/** Make a path segment URL/filesystem friendly (keep letters, digits, dot, dash, underscore). */
function sanitizeSegment(seg) {
  const ext = path.extname(seg);
  const base = seg.slice(0, seg.length - ext.length);
  const cleanBase = base
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase(); // lowercase to avoid case-only collisions on case-insensitive filesystems
  return (cleanBase || 'img') + ext.toLowerCase();
}

/** original on-disk relative path (posix) -> served path under /static */
const assetMap = new Map();

function copyAssets(srcRel, destUnder, flat) {
  const srcAbs = path.join(ROOT, srcRel);
  if (!fs.existsSync(srcAbs)) return;
  const used = new Set();
  const walk = (dir, relParts) => {
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(abs, flat ? relParts : [...relParts, entry.name]);
      } else {
        const origRelPosix = [srcRel, ...relParts, entry.name].join('/');
        const destSegments = (flat ? [] : relParts).map(sanitizeSegment);
        let destName = sanitizeSegment(entry.name);
        let candidate = [...destSegments, destName].join('/');
        // disambiguate collisions between different originals
        let n = 1;
        while (used.has(candidate) && !assetMap.has(origRelPosix)) {
          const ext = path.extname(destName);
          destName = destName.slice(0, -ext.length) + '-' + n++ + ext;
          candidate = [...destSegments, destName].join('/');
        }
        used.add(candidate);
        const served = '/' + destUnder + '/' + candidate;
        assetMap.set(origRelPosix, served);
        const destAbs = path.join(STATIC, destUnder, ...destSegments, destName);
        fs.mkdirSync(path.dirname(destAbs), {recursive: true});
        fs.copyFileSync(abs, destAbs);
      }
    }
  };
  walk(srcAbs, []);
}

/** Resolve a reference string found in markdown to a served /static path, or null. */
function resolveAsset(ref) {
  // strip query/hash, unescape markdown backslashes, decode %20
  let r = ref.split(/[?#]/)[0].replace(/\\(.)/g, '$1');
  try { r = decodeURIComponent(r); } catch { /* ignore */ }
  r = r.replace(/\\/g, '/');
  let m = r.match(/\.gitbook\/assets\/(.+)$/);
  if (m) {
    const orig = '.gitbook/assets/' + m[1];
    return assetMap.get(orig) || ('/assets/' + sanitizeSegment(m[1]));
  }
  m = r.match(/(?:^|\/)images\/(.+)$/);
  if (m) {
    const orig = 'images/' + m[1];
    if (assetMap.has(orig)) return assetMap.get(orig);
    return '/images/' + m[1].split('/').map(sanitizeSegment).join('/');
  }
  return null;
}

// ---------------------------------------------------------------------------
// Content conversion
// ---------------------------------------------------------------------------
const HINT_MAP = {info: 'info', warning: 'warning', danger: 'danger', success: 'tip'};

function splitFrontMatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  if (m) return {fm: m[1], body: src.slice(m[0].length)};
  return {fm: null, body: src};
}

/** Convert one markdown file's body. Returns {body, usesTabs}. ctx = {docDir, mdxDocs}. */
function convertBody(body, ctx = {}) {
  let usesTabs = false;

  // 1) <figure><img src=".." alt=".."><figcaption><p>cap</p></figcaption></figure> -> ![cap](path)
  body = body.replace(
    /<figure>\s*<img\s+[^>]*?src="([^"]+)"[^>]*?>\s*(?:<figcaption>\s*(?:<p>)?([\s\S]*?)(?:<\/p>)?\s*<\/figcaption>\s*)?<\/figure>/gi,
    (_m, src, cap) => {
      const alt = (cap || '').replace(/\s+/g, ' ').trim();
      const resolved = resolveAsset(src) || src;
      return `![${alt}](${resolved})`;
    }
  );

  // 2) standalone <img src=".." ...> (not inside figure) -> markdown image
  body = body.replace(/<img\s+[^>]*?src="([^"]+)"[^>]*?\/?>/gi, (_m, src) => {
    const resolved = resolveAsset(src) || src;
    return `![](${resolved})`;
  });

  // 3) markdown image / link paths pointing at assets.
  //    Handles both `](url)` and the angle-bracket `](<url with spaces (1).png>)` form,
  //    and never rewrites external (http/https/mailto/...) or already-absolute URLs.
  body = body.replace(/(!?)\[([^\]]*)\]\(\s*(<[^>]*>|[^)]*)\)/g, (full, bang, text, destRaw) => {
    const dest = destRaw.trim();
    const angle = dest.startsWith('<') && dest.endsWith('>');
    const url = (angle ? dest.slice(1, -1) : dest).trim();
    if (/^(https?:)?\/\//i.test(url) || /^(mailto:|tel:|data:|#|\/)/i.test(url)) return full;
    const resolved = resolveAsset(url);
    return resolved ? `${bang}[${text}](${resolved})` : full;
  });

  // 4) hints -> admonitions
  body = body.replace(/\{%\s*hint\s+style="(\w+)"\s*%\}/g, (_m, style) => `\n:::${HINT_MAP[style] || 'info'}\n`);
  body = body.replace(/\{%\s*endhint\s*%\}/g, '\n:::\n');

  // 5) code wrappers: {% code ... title="X" ... %} ... {% endcode %}
  body = body.replace(/\{%\s*code\s+([^%]*?)%\}\s*\n(```[^\n]*)/g, (_m, attrs, fence) => {
    const t = attrs.match(/title="([^"]*)"/);
    if (t && !/title=/.test(fence)) return `${fence} title="${t[1]}"`;
    return fence;
  });
  body = body.replace(/\{%\s*code\b[^%]*%\}\s*\n?/g, '');
  body = body.replace(/\n?\{%\s*endcode\s*%\}/g, '');

  // 6) content-ref / page-ref / reference wrappers
  body = body.replace(/\{%\s*content-ref[^%]*%\}\s*\n?/g, '');
  body = body.replace(/\n?\{%\s*endcontent-ref\s*%\}/g, '');
  body = body.replace(/\{%\s*page-ref\s+page="([^"]+)"\s*%\}/g, (_m, p) => {
    const label = path.basename(p).replace(/\.md$/, '').replace(/[-_]/g, ' ');
    return `[${label}](${p})`;
  });
  body = body.replace(/\{%\s*reference[^%]*%\}/g, '');

  // GitBook "broken-reference" placeholders (already dead in the source) -> plain text
  body = body.replace(/\[([^\]]*)\]\(broken-reference\/?\)/g, '$1');

  // 7) embeds
  body = body.replace(/\{%\s*embed\s+url="([^"]+)"[^%]*%\}/g, (_m, u) => `[${u}](${u})`);
  body = body.replace(/\{%\s*embed\s*%\}\s*\n?/g, '');
  body = body.replace(/\n?\{%\s*endembed\s*%\}/g, '');

  // 8) tabs -> MDX Tabs/TabItem
  if (/\{%\s*tabs\s*%\}/.test(body)) {
    usesTabs = true;
    body = body.replace(/\{%\s*tabs\s*%\}/g, '\n<Tabs>');
    body = body.replace(/\{%\s*endtabs\s*%\}/g, '</Tabs>\n');
    body = body.replace(/\{%\s*tab\s+title="([^"]*)"\s*%\}/g, (_m, title) => {
      const value = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'tab';
      return `\n<TabItem value="${value}" label="${title.replace(/"/g, '&quot;')}">\n`;
    });
    body = body.replace(/\{%\s*endtab\s*%\}/g, '\n</TabItem>\n');
  }

  // 9) swagger blocks (rare) -> strip wrappers, keep inner text, flag for review
  if (/\{%\s*swagger/.test(body)) {
    body = body.replace(/\{%\s*(end)?swagger[^%]*%\}/g, '');
    body = '<!-- TODO(migration): review former GitBook swagger block below -->\n' + body;
  }

  // 10) raw/for templating -> strip wrappers (content reviewed manually)
  body = body.replace(/\{%\s*(end)?raw\s*%\}/g, '');
  body = body.replace(/\{%\s*(end)?for\b[^%]*%\}/g, '');

  // 11) point internal links at pages that became .mdx (tab pages) to the right extension
  if (ctx.docDir && ctx.mdxDocs && ctx.mdxDocs.size) {
    body = body.replace(/(\]\(\s*<?)([^)>#\s]+?\.md)(#[^)>]*)?(\s*>?\s*\))/g, (full, pre, target, hash, post) => {
      if (/^(https?:)?\/\//i.test(target) || /^(mailto:|tel:|\/)/i.test(target)) return full;
      const id = path.posix.normalize(path.posix.join(ctx.docDir, target)).replace(/\.md$/, '');
      if (ctx.mdxDocs.has(id)) return pre + target.replace(/\.md$/, '.mdx') + (hash || '') + post;
      return full;
    });
  }

  // tidy excessive blank lines
  body = body.replace(/\n{3,}/g, '\n\n');
  return {body, usesTabs};
}

// ---------------------------------------------------------------------------
// File walking + writing
// ---------------------------------------------------------------------------
function listMarkdown(dirRel) {
  const out = [];
  const walk = (rel) => {
    const abs = path.join(ROOT, rel);
    for (const entry of fs.readdirSync(abs, {withFileTypes: true})) {
      const childRel = rel + '/' + entry.name;
      if (entry.isDirectory()) walk(childRel);
      else if (entry.name.endsWith('.md')) out.push(childRel.replace(/^\.\//, ''));
    }
  };
  walk(dirRel);
  return out;
}

function convertFile(relPath, mdxDocs) {
  const src = fs.readFileSync(path.join(ROOT, relPath), 'utf8').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const {fm, body} = splitFrontMatter(src);
  const docDir = path.posix.dirname(dedotPath(relPath).replace(/\.md$/, ''));
  const {body: converted, usesTabs} = convertBody(body, {docDir, mdxDocs});

  const isRootReadme = relPath === 'README.md';
  const ext = usesTabs ? '.mdx' : '.md';
  // destination keeps the same relative path under docs/, README.md stays README.md (Docusaurus index).
  // Strip leading dots from folder names (Docusaurus ignores dot-folders, e.g. ".net-standard").
  let destRel = dedotPath(relPath).replace(/\.md$/, ext);
  const destAbs = path.join(DOCS, destRel);

  // front matter handling (only emit a block when there is something to put in it)
  const fmLines = [];
  if (fm && fm.trim()) fmLines.push(fm.trim());
  if (isRootReadme && !/^slug:/m.test(fm || '')) fmLines.push('slug: /');
  const fmBlock = fmLines.length ? `---\n${fmLines.join('\n')}\n---\n` : '';

  const header = usesTabs
    ? `import Tabs from '@theme/Tabs';\nimport TabItem from '@theme/TabItem';\n`
    : '';

  const final = fmBlock + (header ? '\n' + header : '') + '\n' + converted.replace(/^\n+/, '');
  fs.mkdirSync(path.dirname(destAbs), {recursive: true});
  fs.writeFileSync(destAbs, final, 'utf8');
}

// ---------------------------------------------------------------------------
// Sidebar generation from SUMMARY.md
// ---------------------------------------------------------------------------
/** Strip a leading dot from each path segment so folders like ".net-standard" become "net-standard". */
function dedotPath(p) {
  return p.split('/').map((seg) => seg.replace(/^\.+(?=[^/])/, '')).join('/');
}

function idFromPath(p) {
  let id = p.replace(/^\.\//, '').replace(/^\//, '');
  if (id.endsWith('/')) id += 'README';
  id = id.replace(/\.md$/, '');
  return dedotPath(id);
}

function generateSidebar() {
  const summary = fs.readFileSync(path.join(ROOT, 'SUMMARY.md'), 'utf8');
  const lines = summary.split(/\r?\n/);
  const root = [];          // top-level sidebar entries
  let baseItems = root;     // where indent-0 links go (root, or the current section's items)
  const stack = [];         // [{indent, node}]

  const linkRe = /^(\s*)\*\s+\[([^\]]+)\]\(([^)]+)\)/;
  const headRe = /^##\s+(.+)$/;

  for (const line of lines) {
    const hm = line.match(headRe);
    if (hm) {
      const label = hm[1].replace(/\s*<a\b[\s\S]*$/, '').trim();
      const category = {type: 'category', label, items: [], collapsed: false};
      root.push(category);
      baseItems = category.items;
      stack.length = 0;
      continue;
    }
    const lm = line.match(linkRe);
    if (!lm) continue;
    const indent = lm[1].replace(/\t/g, '  ').length;
    const node = {type: 'doc', id: idFromPath(lm[3].trim()), label: lm[2].trim(), items: []};

    while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop();
    const parentItems = stack.length ? stack[stack.length - 1].node.items : baseItems;
    parentItems.push(node);
    stack.push({indent, node});
  }

  // A doc that gained children becomes a category linking to its own page.
  const normalize = (node) => {
    if (node.type === 'category') return {...node, items: node.items.map(normalize)};
    if (node.items && node.items.length) {
      return {
        type: 'category',
        label: node.label,
        link: {type: 'doc', id: node.id},
        collapsed: true,
        items: node.items.map(normalize),
      };
    }
    const {items, ...rest} = node;
    return rest;
  };

  const pruned = root
    .map(normalize)
    .filter((n) => !(n.type === 'category' && (!n.items || n.items.length === 0)));

  const js =
    '// AUTO-GENERATED from SUMMARY.md by scripts/migrate-gitbook.mjs. Edit by hand after migration.\n' +
    '/** @type {import(\'@docusaurus/plugin-content-docs\').SidebarsConfig} */\n' +
    'const sidebars = {\n  docs: ' +
    JSON.stringify(pruned, null, 2).replace(/\n/g, '\n  ') +
    ',\n};\n\nmodule.exports = sidebars;\n';
  fs.writeFileSync(path.join(ROOT, 'sidebars.js'), js, 'utf8');
  return pruned;
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------
console.log('Cleaning docs/ ...');
fs.rmSync(DOCS, {recursive: true, force: true});
fs.mkdirSync(DOCS, {recursive: true});

console.log('Copying assets ...');
copyAssets('.gitbook/assets', 'assets', true);
copyAssets('images', 'images', false);
console.log(`  ${assetMap.size} assets copied.`);

// Collect all source markdown files.
let files = [...SOURCE_ROOT_FILES];
for (const dir of SOURCE_DIRS) files.push(...listMarkdown(dir));

// Drop orphan "<name>.md" pages that collide with a sibling "<name>/README.md"
// folder index (GitBook leftovers, not referenced in SUMMARY). The folder index wins.
const skipped = [];
files = files.filter((f) => {
  const base = f.replace(/\.md$/, '');
  const hasFolderIndex = fs.existsSync(path.join(ROOT, base, 'README.md'));
  if (hasFolderIndex) { skipped.push(f); return false; }
  return true;
});
if (skipped.length) console.log(`  Skipping ${skipped.length} orphan page(s): ${skipped.join(', ')}`);

// Pre-compute which destination docs will be .mdx (tab pages) so links can target them.
const mdxDocs = new Set();
for (const f of files) {
  const raw = fs.readFileSync(path.join(ROOT, f), 'utf8');
  if (/\{%\s*tabs\s*%\}/.test(raw)) mdxDocs.add(dedotPath(f).replace(/\.md$/, ''));
}

console.log('Converting pages ...');
let count = 0;
for (const f of files) { convertFile(f, mdxDocs); count++; }
console.log(`  ${count} pages converted.`);

console.log('Generating sidebar ...');
const sb = generateSidebar();
console.log(`  ${sb.length} top-level sidebar entries.`);

console.log('Done.');
