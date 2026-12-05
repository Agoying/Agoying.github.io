#!/usr/bin/env python3
"""Rebuild the file table in index.html from the contents of files/.

Usage:
  python tools/update-files.py            # preview the rows it would write
  python tools/update-files.py --apply    # write them into index.html

Descriptions come from the first Markdown heading in .md files, otherwise
the file name. Rows are written between the FILES:START / FILES:END markers.
No third-party dependencies; Python 3.8+.
"""
from __future__ import annotations

import argparse
import datetime as dt
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES_DIR = ROOT / "files"
INDEX = ROOT / "index.html"
START = "<!-- FILES:START -->"
END = "<!-- FILES:END -->"

ROW = """              <tr>
                <td data-label="文件"><span class="file__name">{name}</span><span class="file__ext {ext}">{ext_upper}</span></td>
                <td data-label="说明">{desc}</td>
                <td class="muted" data-label="大小">{size}</td>
                <td class="muted" data-label="更新">{date}</td>
                <td class="ta-r" data-label=""><a class="dl" href="files/{name}" download aria-label="下载 {name}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 11l5 5 5-5M4 20h16"/></svg><span data-i18n="files.dl">下载</span></a></td>
              </tr>"""


def human_size(num: int) -> str:
    if num < 1024:
        return f"{num} B"
    if num < 1024 * 1024:
        return f"{num / 1024:.1f} KB"
    return f"{num / (1024 * 1024):.1f} MB"


def describe(path: pathlib.Path) -> str:
    if path.suffix.lower() in {".md", ".markdown", ".txt"}:
        try:
            for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
                line = line.strip()
                if line.startswith("#"):
                    return re.sub(r"^#+\s*", "", line)
                if line:
                    return line[:60]
        except OSError:
            pass
    return path.stem.replace("-", " ").replace("_", " ")


def build_rows() -> str:
    if not FILES_DIR.is_dir():
        sys.exit(f"missing folder: {FILES_DIR}")

    entries = [p for p in sorted(FILES_DIR.iterdir()) if p.is_file() and not p.name.startswith(".")]
    rows = []
    for p in entries:
        ext = p.suffix.lower().lstrip(".") or "file"
        rows.append(
            ROW.format(
                name=p.name,
                ext=ext,
                ext_upper=ext.upper()[:4],
                desc=describe(p),
                size=human_size(p.stat().st_size),
                date=dt.date.fromtimestamp(p.stat().st_mtime).strftime("%Y-%m"),
            )
        )
    return "\n".join(rows)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true", help="write into index.html")
    args = ap.parse_args()

    rows = build_rows()
    html = INDEX.read_text(encoding="utf-8")

    if START not in html or END not in html:
        sys.exit(f"markers {START} / {END} not found in {INDEX.name}")

    head, rest = html.split(START, 1)
    _, tail = rest.split(END, 1)

    print(rows)
    if not args.apply:
        print(f"\n(preview only) {rows.count('<tr>')} rows. Re-run with --apply to write.")
        return

    INDEX.write_text(f"{head}{START}\n{rows}\n              {END}{tail}", encoding="utf-8")
    print(f"\nwrote {rows.count('<tr>')} rows into {INDEX.name}")


if __name__ == "__main__":
    main()
