# 图的遍历（反向建图 + DFS）

反向建图后从 n 倒序 dfs，得到每个点能到达的最大编号。源文件：`【模版】图的遍历.cpp`

```cpp
#include<bits/stdc++.h>
using namespace std;
#define endl '\n'
#define ll long long
#define IOS ios::sync_with_stdio(false),cin.tie(0),cout.tie(0)

const int N = 1e5 + 9;
int a[N];
vector<int> dij[N];
void dfs(int x, int d){
    if(a[x]){
        return;
    }
    a[x] = d;
    for(int i = 0;i < dij[x].size();i++){
        dfs(dij[x][i], d);
    }
}
int main(){
    IOS;

    int n, m;
    cin >> n >> m;
    for(int i = 1;i <= m;i++){
        int u, v;
        cin >> u >> v;
        dij[v].push_back(u);
    }
    for(int i = n;i;i--){
        dfs(i, i);
    }
    for(int i = 1;i <= n;i++){
        cout << a[i] << " ";
    }
    cout << endl;
    return 0;
}
```

[下载单独的 .cpp 源文件](./graph-traversal.cpp)
