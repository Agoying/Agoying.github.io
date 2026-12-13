"""站点结构校验：标签配对、id 唯一、页内锚点、本地资源、KaTeX 报错、样式表类覆盖。

用法：python tools/validate.py  （在仓库任意位置运行均可）
"""

import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
css = (ROOT / "assets/css/style.css").read_text(encoding="utf-8")
_katex_path = ROOT / "assets/vendor/katex/katex.min.css"
_katex = _katex_path.read_text(encoding="utf-8", errors="ignore") if _katex_path.exists() else ""
css_classes = set(re.findall(r"\.([a-zA-Z][\w-]*)", css + _katex))

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input",
        "link", "meta", "param", "source", "track", "wbr"}


class Checker(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.errors, self.ids, self.anchor_hrefs = [], [], [], []
        self.local_refs, self.classes = [], set()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag not in VOID:
            self.stack.append((tag, self.getpos()[0]))
        if "id" in a:
            self.ids.append(a["id"])
        if "class" in a:
            self.classes.update(a["class"].split())
        for key in ("href", "src"):
            v = a.get(key, "")
            if v.startswith("#"):
                self.anchor_hrefs.append(v[1:])
            elif v and not re.match(r"^(https?:|mailto:|tel:|data:|#|//)", v):
                self.local_refs.append(v)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack:
            self.errors.append(f"line {self.getpos()[0]}: 多余的 </{tag}>")
            return
        if self.stack[-1][0] == tag:
            self.stack.pop()
        else:
            self.errors.append(
                f"line {self.getpos()[0]}: </{tag}> 与 <{self.stack[-1][0]}> "
                f"(line {self.stack[-1][1]}) 不匹配"
            )


KATEX = {"allowbreak", "mbin", "mclose", "minner", "mop", "mopen", "mord", "mrel",
         "mtight", "mspace", "mfrac", "mpunct", "text", "katex-html", "cjk_fallback",
         "delimsizinginner", "base"}


def check(path: Path) -> bool:
    rel = path.relative_to(ROOT)
    src = path.read_text(encoding="utf-8")
    c = Checker()
    c.feed(src)
    for tag, line in c.stack:
        c.errors.append(f"line {line}: <{tag}> 未闭合")

    ids = c.ids
    dup = {i for i in ids if ids.count(i) > 1}
    missing_anchor = [a for a in c.anchor_hrefs if a and a not in ids]
    missing_files = []
    for ref in c.local_refs:
        clean = ref.split("?")[0].split("#")[0]
        target = (ROOT / clean.lstrip("/")) if clean.startswith("/") else (path.parent / clean)
        if not target.resolve().exists():
            missing_files.append(ref)
    katex_err = src.count("katex-error")
    unknown = sorted(
        cl for cl in c.classes
        if cl not in css_classes and cl not in KATEX
        and not cl.startswith(("is-", "md", "language-"))
    )

    ok = not (c.errors or dup or missing_anchor or missing_files or katex_err or unknown)
    print(f"{'OK ' if ok else 'ERR'} {str(rel):42s} ids:{len(ids):3d} "
          f"重复:{','.join(dup) or '无'} 断锚点:{len(missing_anchor)} "
          f"缺资源:{len(missing_files)} katex错:{katex_err}")
    if c.errors:
        print("   标签:", c.errors[:4])
    if missing_anchor:
        print("   锚点:", missing_anchor[:6])
    if missing_files:
        print("   资源:", missing_files[:6])
    if unknown:
        print("   未覆盖的类:", unknown[:8])
    return ok


def main() -> int:
    files = [ROOT / "index.html", ROOT / "404.html", ROOT / "notes/index.html"]
    files += sorted(ROOT.glob("notes/*/*.html"))
    files = [f for f in files if f.exists()]
    ok = all([check(f) for f in files])
    print(f"\n共 {len(files)} 个页面：" + ("全部通过" if ok else "存在错误"))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
