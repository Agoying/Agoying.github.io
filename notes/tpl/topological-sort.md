# 拓扑排序（Kahn）

入度为 0 入队，逐个删边，最后判断是否所有点都被访问。源文件：`拓扑排序.cpp`

```cpp
#include<bits/stdc++.h>
using namespace std;

const int N = 1e5 + 5;
vector<int> g[N];  // 邻接表
int in[N];         // 入度数组
int n, m;

// 拓扑排序 - 返回是否有拓扑序列
bool topo_sort() {
    queue<int> q;
    vector<int> result;
    
    // 将所有入度为0的节点加入队列
    for(int i = 1; i <= n; i++) {
        if(in[i] == 0) {
            q.push(i);
        }
    }
    
    // BFS处理
    while(!q.empty()) {
        int u = q.front();
        q.pop();
        result.push_back(u);
        
        // 遍历u的所有邻居
        for(int v : g[u]) {
            in[v]--;  // 删除边u->v，v的入度减1
            if(in[v] == 0) {  // 如果v的入度变为0，加入队列
                q.push(v);
            }
        }
    }
    
    // 判断是否所有节点都被访问
    if(result.size() == n) {
        cout << "拓扑序列：";
        for(int x : result) {
            cout << x << " ";
        }
        cout << endl;
        return true;
    } else {
        cout << "存在环，无法拓扑排序！" << endl;
        return false;
    }
}

int main() {
    cin >> n >> m;  // n个节点，m条边
    
    // 读入边
    for(int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;  // 边u->v
        g[u].push_back(v);
        in[v]++;  // v的入度加1
    }
    
    // 执行拓扑排序
    topo_sort();
    
    return 0;
}
```

[下载单独的 .cpp 源文件](./topological-sort.cpp)
