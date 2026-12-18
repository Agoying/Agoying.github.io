# Ago影的一亩三分地

自留地：**C++ 算法笔记 / Android 小工具与 root 折腾 / Windows 小工具 / 资料下载**。
纯手写 HTML + CSS + JS，零运行时依赖，推到 GitHub Pages 就能看。

笔记源文件都在 `notes/` 下（Markdown + KaTeX），跑 `node tools/build-notes.mjs` 生成页面。

线上地址：**https://agoying.github.io**

---

## 一、站点结构

| 区块 | 内容 | 位置 |
| --- | --- | --- |
| 首屏 `#home` | 一句话介绍 + 三个入口 | `index.html` |
| C++ 笔记 `#cpp` | 一个入口进到仓库页 `notes/`：按基础、排序、图、数据结构、树、数论、离散与组合、算法模板分类，共 33 篇（含 17 个模板） | `notes/index.html` + `notes/{algo,cpp,math,tpl}/*.md` → `*.html` |

| Android `#android` | 左：作者的小工具（DailyTodo、HyperReplay）；右：关于 root（Magisk 模块、刷机救砖、root 折腾） | `index.html` |
| Windows `#windows` | 单文件小工具（DailyTodo.exe 已上线，另外两张卡是占位） | `index.html` |
| 小玩意 `#toys` | 可交互的 three.js 圣诞树（内嵌 iframe，手机上退化为海报） | `toys/christmas-tree/` |
| 资料 `#files` | 可下载的速查表与笔记原文 | `files/`、`notes/cpp/*.md` |
| 关于 `#about` | 简介、标签、GitHub / Issue 入口 | `index.html` |

```
Agoying.github.io/
├─ index.html                 首页
├─ 404.html
├─ notes/cpp/                 笔记源文件 + 构建出来的网页
│  ├─ shulun.md / shulun.html      数论
│  └─ crt.md    / crt.html         中国剩余定理
├─ files/                     可直接下载的速查表
├─ toys/
│  └─ christmas-tree/         圣诞树（Vite 构建产物，直接放上来即可）
│     ├─ index.html / assets/ 页面与打包后的 JS、CSS
│     ├─ audio/               背景音乐
│     └─ poster.jpg           手机端与未加载时的海报
├─ tools/
│  ├─ build-notes.mjs         Markdown → 笔记页（含 KaTeX 公式）
│  ├─ template-note.html      笔记页模板
│  ├─ update-files.py         按 files/ 重建下载表格
│  └─ set-domain.ps1          绑自定义域名的辅助脚本（备用）
└─ assets/
   ├─ css/style.css           黑金主题（:root 里改色）
   ├─ js/main.js              主题切换、菜单、复制代码、目录高亮
   ├─ img/                    田字徽记 avatar / favicon
   └─ vendor/katex/           构建期用的 KaTeX 样式与字体
```

## 二、本地预览

```bash
python -m http.server 8080     # 或 npx serve .
```

打开 http://localhost:8080 。笔记入口在首页 `#cpp` 区块，也可以直接开 `notes/cpp/shulun.html`。

## 加一个小玩意

1. 把能独立运行的网页（构建产物也行）整个放进 `toys/<名字>/`，确保根目录有 `index.html`；
2. 在 `index.html` 的 `#toys` 板块里复制一张 `.toy-stage`，把 `iframe` 的 `src`、`.toy-stage__open` 的 `href`、海报 `img` 的 `src` 换成新路径；
3. 截一张 1600×900 的海报存成 `poster.jpg`（≤780px 宽时显示它，避免手机上跑 WebGL）；
4. 导航里加一条 `#toys` 链接就够了，其余样式复用。

## 同步算法文件夹（桌面一键）

`tools\sync-notes.ps1` 把 `E:\GitHub\My-codes\VS Code\算法` 里的 Markdown 同步到站点并重建笔记页。
桌面上的 `同步算法笔记.bat` 双击即可（内部就是 `chcp 65001` + `powershell -File tools\sync-notes.ps1`）。

- 只同步 `$Map` 里映射过的文件：`1.数论.md → notes\cpp\shulun.md`、`中国剩余定理.md → notes\cpp\crt.md`、
  `2.离散数学.md → notes\math\discrete-math.md`、`3.排列组合.md → notes\math\permutation-combination.md`。
- **指纹基线**：`tools\.sync-state.json` 记着每个源文件上次同步时的 SHA256。
  源文件没动过就一个字都不改站内文件（站内版本有排版整理，不能被冲掉）；真的改过了才覆盖，旧版先备份到 `notes\.backup\`。
- 参数：`-DryRun` 只看会改什么、`-Force` 强制覆盖、`-NoBuild` 只同步不构建、`-Push` 顺手提交推送。
- 新建的 Markdown 想上站，先在脚本的 `$Map` 里加一条映射，再跑一次。

## 模板分类（`notes/tpl/`）

`E:\GitHub\My-codes\VS Code\算法\【模版】文件夹` 里的 17 个 C++ 模板是源：

```powershell
python tools/build-templates.py   # 读源 → 套订正 → 写 notes/tpl/<slug>.cpp 与 .md
node tools/build-notes.mjs        # 再生成 notes/tpl/*.html
python tools/validate.py
```

要加一个模板：在 `tools/build-templates.py` 的 `ITEMS` 里加一行（源文件名、slug、标题、老标题列表），重新跑上面三步，再到 `notes/index.html` 的「算法模板」区加一行 `.tree__row`。

## 三、写一篇新笔记

1. 把 Markdown 丢进 `notes/cpp/`（例如 `notes/cpp/graph.md`），公式照常写 `$...$` / `$$...$$`；
2. 首次构建要装依赖（走国内镜像，装完会生成 `tools/node_modules`）：

   ```bash
   cd tools
   npm install --registry=https://registry.npmmirror.com
   cd ..
   ```

3. 生成网页：

   ```bash
   node tools/build-notes.mjs
   ```

   输出 `notes/cpp/graph.html`，标题取 md 里第一个 `#` 标题。

4. 在 `index.html` 的 `#cpp` 区域复制一张 `<article class="note-card">`，改标题、摘要和 `href="notes/cpp/graph.html"`；
5. 想让原文出现在「资料」表里，就再挂一行（见下一节）。

> 公式是**构建时**用 KaTeX 渲染成静态 HTML 的，页面不加载 MathJax、不联网，国内打开也快。
> 源文件里 `cases` 的行尾常写成单个 `\`，构建脚本会自动补成换行，不用手改。

## 四、加一个下载文件

1. 文件放进 `files/`（文件名用英文、数字、短横线）；
2. 在 `index.html` 的 `<table class="file-table">` 里复制一行 `<tr>`，改文件名、说明、大小、时间；
3. 或者懒一点，用脚本按目录重建整张表：

   ```bash
   python tools/update-files.py            # 先预览
   python tools/update-files.py --apply    # 再写入 index.html
   ```

下载地址固定为 `https://agoying.github.io/files/文件名`。单个文件建议 50MB 以内，更大的走
[Releases](https://github.com/Agoying/Agoying.github.io/releases)（单个附件上限 2GB）。

## 五、换配色

黑金主题的颜色都在 `assets/css/style.css` 顶部：

```css
:root {                       /* 深色（默认） */
  --bg: #08080a;  --ink: #efe9dc;
  --gold: #e7c883; --gold-deep: #c39a4e;
  --grad: linear-gradient(102deg, #f8eccb, #e7c883, #c39a4e);
}
html[data-theme="light"] {    /* 浅色 */
  --bg: #f6f1e5; --gold: #9a6f1c;
}
```

改 `--gold` / `--bg` 这一组，按钮、边框、公式块、笔记页会一起变。

## 六、发布

仓库已建好，Pages 绑定在 `main` 分支根目录。日常只需：

```bash
git add .
git commit -m "update: 新增一篇笔记"
git push
```

等一两分钟，https://agoying.github.io 自动更新。

从零开始的话：在 https://github.com/new 建 **Public** 仓库，名字必须是 `Agoying.github.io`，
然后

```bash
git init -b main
git add .
git commit -m "init"
git remote add origin https://github.com/Agoying/Agoying.github.io.git
git push -u origin main
```

再到 Settings → Pages 选 **Deploy from a branch → main → / (root)**。

## 七、几个说明

- **不需要服务器**：GitHub Pages 托管并自带 HTTPS；换自定义域名只是加几条 DNS 记录（`tools/set-domain.ps1` 备用）。
- **不需要构建服务**：笔记只在本地构建，产物 `.html` 直接提交进仓库，Pages 只负责发静态文件。
- 主题偏好存在 `localStorage`；系统开了 `prefers-reduced-motion` 会自动关掉动画。
- 代码块右上角的「复制」按钮由 `assets/js/main.js` 注入，触屏设备也会显示。

---

© Ago影 · 一亩三分地
