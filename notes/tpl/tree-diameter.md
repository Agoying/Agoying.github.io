# 树的直径（两次 DFS）

从任一点找最远点，再从最远点找最远点，距离就是直径。源文件：`【模版】树的直径.cpp`

```cpp
#include<bits/stdc++.h>
using namespace std;
#define endl '\n'
#define ll long long
#define IOS ios::sync_with_stdio(false),cin.tie(0),cout.tie(0)

const int N = 1e6 + 10;
int n;
vector<int> g[N];
bool vis[N];
int ma;
int fa;

void dfs(int u, int dist) {
    vis[u] = true;
    
    if (dist > ma) {
        ma = dist;
        fa = u;
    }
    for (int v : g[u]) {
        if (!vis[v]) {
            dfs(v, dist + 1);
        }
    }
}

int zhijing(){
    ma = -1;
    fa = -1;
    memset(vis, false, sizeof vis);
    dfs(1, 0);
    
    ma = -1;
    memset(vis, false, sizeof vis);
    dfs(fa, 0);
    
    return ma;
}

signed main() {
    IOS;
    
    cin >> n;
    for (int i = 1; i < n; i++) {
        int u, v;
        cin >> u >> v;
        g[u].push_back(v);
        g[v].push_back(u);
    }

    cout << zhijing() << endl;
    
    return 0;
}
```

[下载单独的 .cpp 源文件](./tree-diameter.cpp)
