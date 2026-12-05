# Agoying.github.io

我的主页：**学习笔记 + 文件分享**。纯手写 HTML / CSS / JavaScript，零依赖、零构建，推到 GitHub Pages 就能用。

线上地址：**https://agoying.github.io**

---

## 一、本地预览

双击 `index.html` 就能看。想更接近线上（404、manifest、下载链接都正常），起一个静态服务：

```bash
# 任选一个
python -m http.server 8080
npx serve .
```

然后打开 http://localhost:8080

## 二、发布到 GitHub Pages

关键：**用户主页仓库必须叫 `Agoying.github.io`**（用户名 + `.github.io`），网址才会是 `https://agoying.github.io`，不带子路径。

**第 0 步**：这个仓库现在还不存在，先去 https://github.com/new 建一个 **Public** 仓库，名字填 `Agoying.github.io`，**不要**勾选 "Add a README"（否则第一次 push 会冲突）。

然后在本目录执行：

```bash
cd E:\GitHub\Agoying.github.io
git init -b main
git add .
git commit -m "feat: notes and files"
git remote add origin https://github.com/Agoying/Agoying.github.io.git
git push -u origin main
```

复制完 push 后，在 GitHub 仓库里：**Settings → Pages → Build and deployment**
- Source 选 **Deploy from a branch**
- Branch 选 **main**，目录选 **/ (root)**，Save

等 1～2 分钟，访问 https://agoying.github.io 。之后每次 push 自动重新发布。

> 仓库里已经有 `.nojekyll`，跳过 Jekyll 处理，下划线开头的文件也不会被吃掉。

### 用 SSH 推送

```bash
git remote set-url origin git@github.com:Agoying/Agoying.github.io.git
git push -u origin main
```

## 三、日常维护

### 加一篇笔记

`index.html` 里 `<div class="notes">` 内复制一整段：

```html
<details class="note">
  <summary>
    <span class="note__date">12-20</span>
    <span class="note__title" data-i18n="notes.n4t">标题</span>
    <span class="note__tags"><span>标签</span></span>
  </summary>
  <div class="note__body" data-i18n="notes.n4b">
    <p>正文，可以用 &lt;p&gt; / &lt;ul&gt; / &lt;code&gt;。</p>
  </div>
</details>
```

中文写在标签里；想让英文模式也显示，就在 `assets/js/main.js` 的 `en` 字典里补 `notes.n4t` / `notes.n4b` 两个 key（不补就回退显示中文）。

### 加一个文件

1. 把文件丢进 `files/` 目录（文件名用英文、数字、短横线，别用空格和中文标点）；
2. 在 `index.html` 的 `<table class="file-table">` 里复制一行 `<tr>`，改文件名、说明、大小、更新时间；
3. push。下载地址固定是 `https://agoying.github.io/files/文件名`。

懒得手写 `<tr>` 的话，用自带的小脚本按 `files/` 目录重新生成整张表：

```bash
python tools/update-files.py            # 先看一眼会生成什么
python tools/update-files.py --apply    # 确认没问题再写进 index.html
```

说明那一列会自动取 `.md` 文件的第一个标题；它会覆盖手写的说明和英文翻译，所以改完记得瞄一眼表格。

单个文件建议 50MB 以内。更大的走 [Releases](https://github.com/Agoying/Agoying.github.io/releases)（单个附件最大 2GB），再把下载地址贴进表格。

### 想改哪里

| 想改的东西 | 位置 |
| --- | --- |
| 首页自我介绍、按钮文案 | `index.html` 里带 `data-i18n` 的元素 |
| 英文文案 | `assets/js/main.js` 顶部的 `en` 字典 |
| 打字机轮播的几行字 | `assets/js/main.js` 里的 `roles` |
| 配色 / 圆角 / 字号 | `assets/css/style.css` 顶部 `:root` 变量 |
| 头像 | 替换 `assets/img/avatar.svg`（正方形图片即可） |
| 网站图标 | `assets/img/favicon.svg` |
| 联系方式 | `index.html` 的 `<div class="contact">`，把 GitHub 链接换成你的邮箱 / 微信 / X |

改完记得 `git add . && git commit -m "update" && git push`。

## 四、已包含的功能

- 深色 / 浅色主题，跟随系统并记住选择
- 中英文切换，记住选择
- 笔记用 `<details>` 折叠，不写一行 JS 也能展开
- 文件表格在手机上自动变成卡片列表
- 打字机轮播、滚动进度条、滚动入场动画、回到顶部
- 响应式布局 + 移动端抽屉菜单、滚动高亮当前栏目
- 自定义 404 页、`sitemap.xml`、`robots.txt`、`site.webmanifest`
- 支持 `prefers-reduced-motion`（系统关掉动画时自动降级）
- 无第三方依赖、无字体外链，国内访问也不卡

## 五、目录结构

```
Agoying.github.io/
├─ index.html
├─ 404.html
├─ site.webmanifest
├─ robots.txt
├─ sitemap.xml
├─ .nojekyll
├─ README.md
├─ tools/
│  ├─ update-files.py       ← 按 files/ 目录重建下载表格
│  └─ set-domain.ps1        ← 绑定自定义域名 + 解析检查
├─ files/                   ← 放要分享的文件，push 后可直接下载
│  ├─ git-cheatsheet.md
│  ├─ markdown-cheatsheet.md
│  └─ README.md
└─ assets/
   ├─ css/style.css
   ├─ js/main.js
   └─ img/
      ├─ avatar.svg
      └─ favicon.svg
```

## 六、换成自己的域名

站点还是 GitHub 的服务器在跑，只是让域名指向 GitHub Pages —— **不用买服务器、不用备案（指托管在 GitHub 上，域名本身按你注册商要求走）**。

### 0. 先想清楚用哪种

| 想要的样子 | 记录类型 | 说明 |
| --- | --- | --- |
| `example.com`（根域名） | 4 条 A + 可选 4 条 AAAA | 最常用，也最省心 |
| `www.example.com` | 1 条 CNAME | 只配 CNAME，不用记 IP |
| `home.example.com`（任意子域名） | 1 条 CNAME | 适合挂子项目、子站 |

### 1. 一条命令写 CNAME + 告诉你加什么解析

仓库里带了脚本，`-DryRun` 只看不改：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools/set-domain.ps1 -Domain 你的域名 -DryRun
powershell -NoProfile -ExecutionPolicy Bypass -File tools/set-domain.ps1 -Domain 你的域名
```

它会：写根目录 `CNAME`（只一行域名）→ 打印该加的 DNS 记录 → 提交并推送。

根域名的四条 A 记录：

```
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

`www` 用 CNAME 指向 `agoying.github.io`。

### 2. 去域名商加记录

- **阿里云 / 腾讯云 / 华为云**：域名 → 解析 → 添加记录，主机记录填 `@`（根域名）或 `www`，记录类型选 A / CNAME
- **Cloudflare**：先选 **DNS only（灰云）**，证书签发稳定后再考虑开代理；开了代理也别开 "Always Use HTTPS" 之外的强制跳转
- **Namecheap / Porkbun**：Advanced DNS → Add new record

### 3. GitHub 上确认

1. https://github.com/Agoying/Agoying.github.io/settings/pages
2. **Custom domain** 填域名 → Save，等到显示 *DNS check successful*
3. 证书签发后（几分钟到几小时）勾上 **Enforce HTTPS**
4. 之后 `https://agoying.github.io` 会自动 301 跳到新域名

### 4. 验证

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools/set-domain.ps1 -Domain 你的域名 -Check
```

看 A 记录是不是 `185.199.1xx.153`，以及 http/https 是否都 200。

> 踩坑提醒：`CNAME` 文件只能有一行域名、不能有 BOM；脚本已经按这个写。换域名时先改 `CNAME` 再改 DNS，避免中间出现证书不匹配。

---

© Agoying
