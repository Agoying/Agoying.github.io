# 强连通分量（Kosaraju）

正图 dfs 出后序，反图按逆序再 dfs，每次得到一个强连通分量。源文件：`强连通分量.cpp`

```cpp
#include<bits/stdc++.h>
using namespace std;

const int N = 1e5 + 5;
vector<int> g[N];      // 原图
vector<int> rg[N];     // 反向图
vector<int> order;     // 后序遍历顺序
bool vis[N];           // 访问标记
int scc[N];            // 强连通分量编号
int scc_cnt;           // 强连通分量数量
int n, m;

// 第一次DFS：后序遍历
void dfs1(int u) {
    vis[u] = true;
    for(int v : g[u]) {
        if(!vis[v]) {
            dfs1(v);
        }
    }
    order.push_back(u);
}

// 第二次DFS：在反向图上找强连通分量
void dfs2(int u, int id) {
    scc[u] = id;
    for(int v : rg[u]) {
        if(scc[v] == -1) {
            dfs2(v, id);
        }
    }
}

// Kosaraju算法求强连通分量
void kosaraju() {
    // 初始化
    memset(vis, false, sizeof(vis));
    memset(scc, -1, sizeof(scc));
    order.clear();
    scc_cnt = 0;
    
    // 第一次DFS：后序遍历
    for(int i = 1; i <= n; i++) {
        if(!vis[i]) {
            dfs1(i);
        }
    }
    
    // 第二次DFS：按后序遍历的逆序在反向图上找强连通分量
    for(int i = order.size() - 1; i >= 0; i--) {
        int u = order[i];
        if(scc[u] == -1) {
            dfs2(u, scc_cnt++);
        }
    }
}

// 输出强连通分量
void print_scc() {
    cout << "强连通分量数量: " << scc_cnt << endl;
    
    // 按分量编号分组输出
    vector<vector<int>> components(scc_cnt);
    for(int i = 1; i <= n; i++) {
        components[scc[i]].push_back(i);
    }
    
    for(int i = 0; i < scc_cnt; i++) {
        cout << "分量 " << i << ": ";
        for(int node : components[i]) {
            cout << node << " ";
        }
        cout << endl;
    }
}

int main() {
    cin >> n >> m;  // n个节点，m条边
    
    // 读入边，构建原图和反向图
    for(int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;  // 边u->v
        g[u].push_back(v);      // 原图
        rg[v].push_back(u);     // 反向图
    }
    
    // 执行Kosaraju算法
    kosaraju();
    
    // 输出结果
    print_scc();
    
    return 0;
}
```

[下载单独的 .cpp 源文件](./scc-kosaraju.cpp)

<details class="note-changes">
<summary>本篇改动（发布前校对）</summary>

1. 首行 `#include<bits/stdc++.h>using namespace std;` 挤在同一行，预处理指令会把 `using` 当成头文件名的一部分而编译失败，拆成两行。

</details>
