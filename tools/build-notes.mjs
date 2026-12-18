/**
 * 把 notes/**\/*.md 编译成静态 HTML（数学公式在构建期用 KaTeX 渲染，页面零 JS 依赖）。
 *
 *   node tools/build-notes.mjs
 *
 * 依赖只装在 tools/node_modules（不进仓库，见 .gitignore）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from './node_modules/marked/lib/marked.esm.js';
import katex from './node_modules/katex/dist/katex.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..');
const NOTES = path.join(ROOT, 'notes');
const TEMPLATE = fs.readFileSync(path.join(here, 'template-note.html'), 'utf8');

const KATEX_OPTS = { throwOnError: false, strict: false, displayMode: false, output: 'html' };

/** 修一些手写 LaTeX 的小毛病，避免渲染出红字 */
function fixTex(tex) {
  return tex
    .replace(/\\N(?![a-zA-Z])/g, '\\mathbb{N}')
    .replace(/\\Z(?![a-zA-Z])/g, '\\mathbb{Z}')
    .replace(/\\R(?![a-zA-Z])/g, '\\mathbb{R}')
    .replace(/\\\\\s*$/gm, '\\\\');
}

/**
 * 源笔记里 cases/aligned 的行尾常写成单个反斜杠（\），KaTeX 会当成控制空格，
 * 于是整个 cases 挤成一行。这里把「行尾奇数个反斜杠」补成偶数个，真正的换行才是 \\\\。
 */
function fixRowBreaks(tex) {
  return tex
    .split('\n')
    .map((line) => {
      const m = line.match(/(\\+)\s*$/);
      if (!m) return line;
      return m[1].length % 2 === 1 ? line.trimEnd() + '\\' : line;
    })
    .join('\n');
}

/**
 * 把 $...$ / $$...$$ / \(...\) / \[...\] 抽成占位符，
 * 交给 marked 处理完结构后，再塞回 KaTeX 渲染好的 HTML。
 */
function extractMath(src) {
  const store = [];
  const put = (tex, display) => {
    const html = katex.renderToString(fixRowBreaks(fixTex(tex)), { ...KATEX_OPTS, displayMode: display });
    store.push(html);
    return `%%MATH${store.length - 1}%%`;
  };

  let out = src;

  // 代码块先保护起来，里面的 $ 不是公式
  const codeBlocks = [];
  out = out.replace(/^```.*?^```/gms, (m) => {
    codeBlocks.push(m);
    return `%%CODE${codeBlocks.length - 1}%%`;
  });
  out = out.replace(/`[^`\n]+`/g, (m) => {
    codeBlocks.push(m);
    return `%%CODE${codeBlocks.length - 1}%%`;
  });

  out = out.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => put(tex.trim(), true));
  out = out.replace(/\\\[([\s\S]+?)\\\]/g, (_, tex) => put(tex.trim(), true));
  out = out.replace(/\\\(([\s\S]+?)\\\)/g, (_, tex) => put(tex.trim(), false));
  out = out.replace(/(^|[^\\$])\$([^\n$]+?)\$/g, (m, pre, tex) => pre + put(tex.trim(), false));

  return {
    text: out.replace(/%%CODE(\d+)%%/g, (_, i) => codeBlocks[Number(i)]),
    restore(html) {
      return html.replace(/%%MATH(\d+)%%/g, (_, i) => store[Number(i)]);
    },
  };
}

/**
 * 笔记里指向同级 .cpp 的链接（作者本地文件，没随笔记发布）改成不可点的引用，
 * 免得线上点出 404。
 */
const MD_ALIASES = { '中国剩余定理.md': 'crt.html' };

/** 原文里指向本地文件、或者手写锚点的链接，线上要么 404 要么点不动，这里统一修一遍 */
function fixLocalLinks(html, ids, dir) {
  let out = html;

  // 1. 指向同级 .cpp/.h 的链接：同目录下真的有这个文件就保留（可下载），否则改成不可点的引用
  out = out.replace(
    /<a href="\.\/([^"]+\.(?:cpp|cc|cxx|h|hpp))"([^>]*)>([\s\S]*?)<\/a>/g,
    (m, file, attrs, text) => {
      let name = file;
      try { name = decodeURIComponent(file); } catch {}
      const there = dir && fs.existsSync(path.join(dir, name));
      return there
        ? `<a href="./${file}" download${attrs}>${text}</a>`
        : `<span class="xref" title="原文里的 ${name} 没有随笔记发布">${text}</span>`;
    }
  );

  // 2. 指向同级 .md 的链接：已发布的换成页面，否则转成不可点引用
  out = out.replace(/<a href="\.\/([^"]+\.md)"([^>]*)>([\s\S]*?)<\/a>/g, (m, file, attrs, text) => {
    let name = file;
    try { name = decodeURIComponent(file); } catch {}
    const stem = name.replace(/\.md$/, '');
    const target = MD_ALIASES[name] || (PUBLISHED.has(stem) ? `${stem}.html` : null);
    return target
      ? `<a href="./${target}"${attrs}>${text}</a>`
      : `<span class="xref" title="原文里的 ${name} 没有随笔记发布">${text}</span>`;
  });

  // 3. 手写 #锚点 与生成 id 对不上时，按“id 以标题结尾”找回
  out = out.replace(/<a href="#([^"]+)"([^>]*)>([\s\S]*?)<\/a>/g, (m, frag, attrs, text) => {
    let decoded = frag;
    try { decoded = decodeURIComponent(frag); } catch {}
    if (ids.has(decoded)) return m;
    const hit = [...ids].find((id) => id.endsWith(decoded) || id.endsWith('-' + decoded));
    return hit ? `<a href="#${hit}"${attrs}>${text}</a>` : m;
  });

  return out;
}

/** 给 h2/h3 加锚点 id，并生成侧边目录 */
function withToc(html) {
  const items = [];
  const seen = new Map();
  const body = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (m, level, inner) => {
    const text = inner.replace(/<[^>]+>/g, '').trim();
    let id = text
      .toLowerCase()
      .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
      .replace(/^-+|-+$/g, '') || `sec-${items.length + 1}`;
    const n = (seen.get(id) || 0) + 1;
    seen.set(id, n);
    if (n > 1) id = `${id}-${n}`;
    items.push({ level: Number(level), id, text });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });

  const toc = items
    .map((i) => `<a class="note-toc__item lv${i.level}" href="#${i.id}">${i.text}</a>`)
    .join('\n      ');

  return { body, toc: toc || '<p class="note-toc__empty">（这篇没有小节）</p>' };
}

function collect(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collect(full));
    else if (entry.name.endsWith('.md') && entry.name !== 'README.md') out.push(full);
  }
  return out;
}

const PUBLISHED = new Set(collect(NOTES).map((f) => path.basename(f, '.md')));

function render(file) {
  const source = fs.readFileSync(file, 'utf8');
  const { stripped, store: detailStore } = liftDetails(source);
  const raw = stripped;
  const { text, restore } = extractMath(raw);

  const titleMatch = text.match(/^#\s+(.+)$/m);
  const title = (titleMatch ? titleMatch[1] : path.basename(file, '.md')).trim();
  const cleaned = text.replace(/^#\s+.+$/m, '').replace(/^\[toc\]\s*$/gim, '');

  marked.setOptions({ mangle: false, headerIds: false, gfm: true, breaks: false });
  let html = marked.parse(cleaned);
  html = restore(html);
  html = restoreDetails(html, detailStore);
  const { body, toc } = withToc(html);
  const ids = new Set([...body.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
  const fixedBody = fixLocalLinks(body, ids, path.dirname(file));

  const relDir = path.relative(NOTES, path.dirname(file)).split(path.sep).join('/');
  const base = path.basename(file, '.md');
  const rawHref = `/notes/${relDir ? relDir + '/' : ''}${base}.md`;

  const CATEGORIES = {
    '01-review': ['基础语法与工具', 'cat-basic'],
    '04-bitwise': ['基础语法与工具', 'cat-basic'],
    '05-stl': ['基础语法与工具', 'cat-basic'],
    '02-sort-binary': ['排序与查找', 'cat-sort'],
    '03-dfs-bfs': ['图与搜索', 'cat-graph'],
    '06-stack-queue': ['数据结构', 'cat-ds'],
    '07-monotonic': ['数据结构', 'cat-ds'],
    '08-tree': ['树', 'cat-tree'],
    '09-number-theory-1': ['数论', 'cat-nt'],
    '10-number-theory-2': ['数论', 'cat-nt'],
    '11-number-theory-3': ['数论', 'cat-nt'],
    '12-phi-kmp': ['数论', 'cat-nt'],
    shulun: ['数论', 'cat-nt'],
    'discrete-math': ['离散与组合', 'cat-discrete'],
    'permutation-combination': ['离散与组合', 'cat-discrete'],
    crt: ['数论', 'cat-nt'],
    kmp: ['算法模板', 'cat-tpl'],
    'sparse-table': ['算法模板', 'cat-tpl'],
    'bit-point-add-range-sum': ['算法模板', 'cat-tpl'],
    'bit-range-add-point-query': ['算法模板', 'cat-tpl'],
    'bit-range-add-range-sum': ['算法模板', 'cat-tpl'],
    'bit2d-range-add-range-sum': ['算法模板', 'cat-tpl'],
    'binary-heap': ['算法模板', 'cat-tpl'],
    'dijkstra-lite': ['算法模板', 'cat-tpl'],
    dijkstra: ['算法模板', 'cat-tpl'],
    kruskal: ['算法模板', 'cat-tpl'],
    lca: ['算法模板', 'cat-tpl'],
    'graph-traversal': ['算法模板', 'cat-tpl'],
    'tree-diameter': ['算法模板', 'cat-tpl'],
    'binary-tree-traversal': ['算法模板', 'cat-tpl'],
    'graph-storage': ['算法模板', 'cat-tpl'],
    'scc-kosaraju': ['算法模板', 'cat-tpl'],
    'topological-sort': ['算法模板', 'cat-tpl'],
  };
  const [CATEGORY, CAT_ANCHOR] = CATEGORIES[base] || ['C++ 笔记', ''];
  const CAT_HREF = '/notes/' + (CAT_ANCHOR ? '#' + CAT_ANCHOR : '');
  const SECTION_LABEL = 'C++ 笔记';
  const SECTION_HREF = '/notes/';
  const SECTION_BACK = ' C++ 笔记';
  const NAV = [
    ['/#home', '首页'],
    ['/#cpp', 'C++ 笔记'],
    ['/#android', 'Android'],
    ['/#windows', 'Windows'],
    ['/#files', '资料'],
  ]
    .map(([href, label]) => `<a href="${href}"${href === '/#cpp' ? ' class="is-current"' : ''}>${label}</a>`)
    .join('\n      ');

  const page = TEMPLATE
    .replaceAll('{{TITLE}}', escapeHtml(title))
    .replace('{{DESC}}', escapeHtml(title + ' — Ago影的' + SECTION_LABEL))
    .replace('{{NAV}}', NAV)
    .replaceAll('{{SECTION_LABEL}}', SECTION_LABEL)
    .replaceAll('{{SECTION_BACK}}', SECTION_BACK)
    .replaceAll('{{CATEGORY}}', CATEGORY)
    .replaceAll('{{CAT_HREF}}', CAT_HREF)
    .replaceAll('{{SECTION_HREF}}', SECTION_HREF)
    .replace('{{TOC}}', toc)
    .replace('{{BODY}}', `<h1 class="prose__title">${escapeHtml(title)}</h1>\n${fixedBody}`)
    .replaceAll('{{RAW}}', rawHref);

  const outFile = file.replace(/\.md$/, '.html');
  fs.writeFileSync(outFile, page, 'utf8');
  return { outFile, title, headings: toc.split('class="note-toc__item').length - 1, bytes: page.length };
}

/** 把一段 markdown 渲染成 HTML（公式照样过 KaTeX） */
function renderChunk(src) {
  const { text, restore } = extractMath(src);
  return restore(marked.parse(text));
}

/**
 * 笔记末尾的 <details class="note-changes"> 是原生 HTML 块，marked 不会解析里面的 markdown，
 * 于是先把内容抽出来单独渲染，最后再拼回去。
 */
function liftDetails(md) {
  const store = [];
  const stripped = md.replace(/<details class="note-changes">([\s\S]*?)<\/details>/g, (_, inner) => {
    const m = inner.match(/<summary>([\s\S]*?)<\/summary>/);
    const summary = m ? m[1].replace(/<[^>]+>/g, "").trim() : "本篇改动";
    const body = m ? inner.replace(/<summary>[\s\S]*?<\/summary>/, "") : inner;
    store.push({ summary, body: body.trim() });
    return `\n\n@@DETAILS${store.length - 1}@@\n\n`;
  });
  return { stripped, store };
}

function restoreDetails(html, store) {
  return html.replace(/(?:<p>)?@@DETAILS(\d+)@@(?:<\/p>)?/g, (_, i) => {
    const d = store[Number(i)];
    if (!d) return "";
    return `<details class="note-changes"><summary>${d.summary}</summary>\n${renderChunk(d.body)}\n</details>`;
  });
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const files = collect(NOTES);
if (!files.length) {
  console.error('notes/ 下没有 .md 文件');
  process.exit(1);
}
for (const f of files) {
  const r = render(f);
  console.log(`✓ ${path.relative(ROOT, r.outFile)}  (${r.headings} 个目录项, ${(r.bytes / 1024).toFixed(1)} KB)`);
}
