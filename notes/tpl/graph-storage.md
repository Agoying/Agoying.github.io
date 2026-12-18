# 图的存储（邻接矩阵 + 邻接表）

同一张无向图存两种：vis 矩阵与邻接表 s，邻接表排序后输出。源文件：`图的存储.cpp`

```cpp
#include<bits/stdc++.h>
using namespace std;
int main(){
    int n,m;
    cin >> n >> m;
    vector<vector<int>> vis(n,vector<int> (n,0));
    vector<vector<int>> s(n);
    while(m--){
        int u,v;
        cin >> u >> v;
        u--,v--;
        vis[u][v] = 1;
        vis[v][u] = 1;
        s[u].push_back(v);
        s[v].push_back(u);
    }
    for(int i = 0; i < n; i++){
        for(int j = 0; j < n; j++){
            cout << vis[i][j] << " ";
        }
        cout << endl;
    }
    for(int i = 0; i < n; i++){
        sort(s[i].begin(), s[i].end());
        cout << s[i].size();
        for(int j = 0; j < s[i].size(); j++){
            cout << " " << s[i][j] + 1;
        }
        cout << endl;
    }
    
    return 0;
}
```

[下载单独的 .cpp 源文件](./graph-storage.cpp)
