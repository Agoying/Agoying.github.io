"""把算法文件夹里的【模版】文件夹整理成站点「算法模板」分类的页面。

用法：python tools/build-templates.py
源目录：E:\\GitHub\\My-codes\\VS Code\\算法\\【模版】文件夹
产物：  notes/tpl/<slug>.cpp   （原样 + 下面 FIXES 里的订正）
        notes/tpl/<slug>.md    （供 build-notes.mjs 编译成 html）
"""

import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(r"E:\GitHub\My-codes\VS Code\算法\【模版】文件夹")
OUT = ROOT / "notes" / "tpl"

# slug, 源文件名, 标题, 一句话说明
ITEMS = [
    ("kmp", "KMP【模版】.cpp", "KMP 字符串匹配",
     "next 数组 + 线性匹配，输出模式串在文本串里出现的每个位置（0-based）"),
    ("sparse-table", "ST表【模版】.cpp", "ST 表（静态区间最值）",
     "预处理 Logn 与 f[i][j]，O(1) 回答区间最大值"),
    ("bit-point-add-range-sum", "【模板】树状数组 1 ：单点修改，区间查询.cpp", "树状数组 1：单点加、区间和",
     "单点修改 + 前缀和查询，两道树状数组入门题的第一道"),
    ("bit-range-add-point-query", "【模板】 树状数组 2 ：区间修改，单点查询.cpp", "树状数组 2：区间加、单点查",
     "差分数组放进树状数组：区间加就改两个点，单点查就是前缀和"),
    ("bit-range-add-range-sum", "【模板】树状数组 3 ：区间修改，区间查询.cpp", "树状数组 3：区间加、区间和",
     "开两棵树（tree1 存 d、tree2 存 d×下标），前缀和 = s×Σd − Σ(d×i)"),
    ("bit2d-range-add-range-sum", "【模板】二维树状数组 3：区间修改，区间查询.cpp", "二维树状数组 3：区间加、区间和",
     "四棵二维树状数（t1..t4）维护二维差分，容斥求矩形和"),
    ("binary-heap", "【模板】二叉堆.cpp", "二叉堆（手写小根堆）",
     "上浮 up / 下沉 down，支持插入、取最小、删除最小"),
    ("dijkstra-lite", "【模板】单源最短路（弱化版）.cpp", "单源最短路（弱化版）",
     "暂时是空壳：只有空的 main，还没开始写"),
    ("dijkstra", "【模版】单源最短路.cpp", "单源最短路（Dijkstra + 堆优化）",
     "邻接表 + 优先队列，输出源点到每个点的最短路，不可达输出 2^31-1"),
    ("kruskal", "【模板】最小生成树(krusal).cpp", "最小生成树（Kruskal）",
     "按边权排序 + 并查集合并，不连通输出 orz"),
    ("lca", "【模板】最近公共祖先（LCA）.cpp", "最近公共祖先（倍增）",
     "dfs 预处理 depth 与倍增表，logn=20（n ≤ 5e5）"),
    ("graph-traversal", "【模版】图的遍历.cpp", "图的遍历（反向建图 + DFS）",
     "反向建图后从 n 倒序 dfs，得到每个点能到达的最大编号"),
    ("tree-diameter", "【模版】树的直径.cpp", "树的直径（两次 DFS）",
     "从任一点找最远点，再从最远点找最远点，距离就是直径"),
    ("binary-tree-traversal", "【模版】遍历一半二叉树（前中后序遍历）.cpp", "二叉树前中后序遍历",
     "递归写法，读入 n 与每个结点的左右儿子，按前/中/后序各输出一行"),
    ("graph-storage", "图的存储.cpp", "图的存储（邻接矩阵 + 邻接表）",
     "同一张无向图存两种：vis 矩阵与邻接表 s，邻接表排序后输出"),
    ("scc-kosaraju", "强连通分量.cpp", "强连通分量（Kosaraju）",
     "正图 dfs 出后序，反图按逆序再 dfs，每次得到一个强连通分量"),
    ("topological-sort", "拓扑排序.cpp", "拓扑排序（Kahn）",
     "入度为 0 入队，逐个删边，最后判断是否所有点都被访问"),
]

# 每处订正：源文件名 -> [(旧写法, 新写法, 写给人看的说明), ...]
FIXES = {
    "KMP【模版】.cpp": [
        (
            "vector<int> kmpSearch(const string& s,const string& p){\n"
            "    vector<int> next = init(p);\n"
            "    vector<int> res;\n"
            "    int j = 0;\n"
            "    for(int i = 0;i < m;i++){",
            "vector<int> kmpSearch(const string& s,const string& p){\n"
            "    int n = (int)p.size(), m = (int)s.size();\n"
            "    vector<int> next = init(p);\n"
            "    vector<int> res;\n"
            "    int j = 0;\n"
            "    for(int i = 0;i < m;i++){",
            "`kmpSearch` 原来拿全局 `n`/`m`（输入里读的长度）当模式串/文本长度，改函数内取 `p.size()`、`s.size()`，长度对不上也不会越界。",
        ),
    ],
    "ST表【模版】.cpp": [
        (
            "    for(int j = 1;j <= 21;j++){",
            "    for(int j = 1;j < 21;j++){",
            "`f` 只有 21 列（下标 0–20），外层循环 `j <= 21` 会写到 `f[i][21]` 越界，改成 `j < 21`。",
        ),
    ],
    "【模板】二维树状数组 3：区间修改，区间查询.cpp": [
        (
            "            res += (X+1) *(Y+1) * t1[i][j] \n"
            "                - (Y+1) * t2[i][j] \n"
            "                - (X+1) * t3[i][j] \n"
            "                - t4[i][j];",
            "            res += (X+1) * (Y+1) * t1[i][j]\n"
            "                - (Y+1) * t2[i][j]\n"
            "                - (X+1) * t3[i][j]\n"
            "                + t4[i][j];",
            "`query()` 展开 (X+1)(Y+1) 后，`t4` 的符号应为加号，原文写成了减号。",
        ),
        (
            "    return query(c,d) - query(a-1,d) - query(c,b-1) - query(a-1,b-1);",
            "    return query(c,d) - query(a-1,d) - query(c,b-1) + query(a-1,b-1);",
            "`ask()` 是二维前缀和的容斥，最后一项 `query(a-1,b-1)` 应为加号。",
        ),
    ],
    "【模版】单源最短路.cpp": [
        (
            "#define PII pair<int, int>",
            "#define PII pair<long long, int>",
            "最短路累加会超过 32 位，`PII` 改为 `pair<long long, int>`。",
        ),
        (
            "int n, m, h[N], w[N], e[N], ne[N], idx, dist[N];\nbool st[N];",
            "int n, m, h[N], w[N], e[N], ne[N], idx, s;\nlong long dist[N];\nbool st[N];\nconst long long INF = 0x3f3f3f3f3f3f3f3fLL;",
            "补上没声明的源点 `s`；`dist` 改为 `long long` 并加 `INF`。",
        ),
        (
            "int dijkstra(){",
            "long long dijkstra(){",
            None,
        ),
        (
            "    if (dist[n] == 0x3f3f3f3f) return -1;\n    return dist[n];",
            "    if (dist[n] >= INF / 2) return -1;\n    return dist[n];",
            "函数返回类型改为 `long long`，不可达判断改为和 `INF / 2` 比较。",
        ),
        (
            "        if(dist[i] == 0x3f3f3f3f){",
            "        if(dist[i] >= INF / 2){",
            "输出时不可达判断同样改为 `>= INF / 2`。",
        ),
    ],
    "强连通分量.cpp": [
        (
            "#include<bits/stdc++.h>using namespace std;",
            "#include<bits/stdc++.h>\nusing namespace std;",
            "首行 `#include<bits/stdc++.h>using namespace std;` 挤在同一行，预处理指令会把 `using` 当成头文件名的一部分而编译失败，拆成两行。",
        ),
    ],
}

# 二叉堆：size 与 std::size 重名（单独处理，避免上面 @ 里的长文本）
HEAP_FIXES = [
    ("int size = 0;", "int sz = 0;", "`size` 与 `std::size` 重名（`using namespace std` 下编译报 ambiguous），改名 `sz`。"),
    ("while (2 * idx <= size) {", "while (2 * idx <= sz) {", None),
    ("if (child + 1 <= size && num[child + 1] < num[child]) {", "if (child + 1 <= sz && num[child + 1] < num[child]) {", None),
    ("    size++;", "    sz++;", None),
    ("    num[1] = num[size];", "    num[1] = num[sz];", None),
    ("    size--;", "    sz--;", None),
    ("    up(size);", "    up(sz);", None),
    ("        } else if (op == 3) {\n            del();\n        }", "        } else if (op == 3) {\n            if (sz > 0) del();\n        }", None),
]
FIXES["【模板】二叉堆.cpp"] = HEAP_FIXES


def main() -> int:
    if not SRC.exists():
        print(f"找不到模板目录：{SRC}")
        return 1
    OUT.mkdir(parents=True, exist_ok=True)
    made = 0
    for slug, srcname, title, desc in ITEMS:
        f = SRC / srcname
        if not f.exists():
            print(f"跳过（源文件不存在）：{srcname}")
            continue
        raw = f.read_text(encoding="utf-8")
        code = raw.replace("\r\n", "\n")
        notes = []
        for old, new, why in FIXES.get(srcname, []):
            if old in code:
                code = code.replace(old, new, 1)
                if why:
                    notes.append(why)
            else:
                print(f"  ! 订正没命中（源文件可能已改）：{srcname} :: {old.splitlines()[0][:60]}")
        # 去掉文件末尾多余的空白行
        code = code.rstrip() + "\n"

        cpp = OUT / f"{slug}.cpp"
        cpp.write_bytes(code.encode("utf-8"))

        md = OUT / f"{slug}.md"
        parts = [
            f"# {title}",
            "",
            f"{desc}。源文件：`{srcname}`",
            "",
            "```cpp",
            code.rstrip("\n"),
            "```",
            "",
            f"[下载单独的 .cpp 源文件](./{slug}.cpp)",
            "",
        ]
        if notes:
            parts += [
                '<details class="note-changes">',
                "<summary>本篇改动（发布前校对）</summary>",
                "",
            ]
            for i, n in enumerate(notes, 1):
                parts.append(f"{i}. {n}")
            parts += ["", "</details>", ""]
        md.write_bytes("\n".join(parts).encode("utf-8"))
        made += 1
    print(f"生成 {made} 个模板 → {OUT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
