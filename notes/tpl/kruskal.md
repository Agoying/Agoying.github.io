# 最小生成树（Kruskal）

按边权排序 + 并查集合并，不连通输出 orz。源文件：`【模板】最小生成树(krusal).cpp`

```cpp
#include<bits/stdc++.h>
using namespace std;
#define endl '\n'
#define ll long long
#define IOS ios::sync_with_stdio(false),cin.tie(0),cout.tie(0)

const int N = 1e6 + 10;
int n, m;
int p[N];
struct Edge {
    int u, v, w;
    bool operator < (const Edge &e) const {
        return w < e.w;
    }
};

vector<Edge> e;
int find(int x) {
    if (p[x] != x) p[x] = find(p[x]);
    return p[x];
}

void merge(int a, int b) {
    a = find(a), b = find(b);
    if (a == b) return;
    p[a] = b;
}

ll kruskal() {
    for (int i = 1; i <= n; i++) {
        p[i] = i;
    }
    
    sort(e.begin(), e.end());
    
    ll ans = 0;
    int cnt = 0;
    for (auto &edge : e) {
        int u = edge.u, v = edge.v, w = edge.w;
        if (find(u) != find(v)) {
            merge(u, v); 
            ans += w;
            cnt++;
        }
    }
    
    if (cnt == n - 1) {
        return ans;
    } else {
        return -1;
    }
}

signed main() {
    IOS;
    
    cin >> n >> m;
    for (int i = 1; i <= m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        e.push_back({u, v, w});
    }
    
    ll res = kruskal();
    
    if (res == -1) {
        cout << "orz" << endl;
    } else {
        cout << res << endl;
    }
    
    return 0;
}
```

[下载单独的 .cpp 源文件](./kruskal.cpp)
