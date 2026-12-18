# 最近公共祖先（倍增）

dfs 预处理 depth 与倍增表，logn=20（n ≤ 5e5）。源文件：`【模板】最近公共祖先（LCA）.cpp`

```cpp
#include <bits/stdc++.h>
using namespace std;
#define endl '\n'
typedef long long ll;
#define IOS ios::sync_with_stdio(false),cin.tie(0),cout.tie(0)
const int N = 5e5+50;
const int logn = 20;
vector<int> tree[N];
int depth[N];
int an[N][logn];

void dfs(int n,int par,int d){
    depth[n] = d;
    an[n][0] = par;
    for(int i = 1; i < logn;i++){
        if(an[n][i - 1] != -1){
            an[n][i] = an[an[n][i - 1]][i - 1];
        }
        else{
            an[n][i] = -1;
        }
    }
    for(int nei : tree[n]){
        if(nei != par){
            dfs(nei,n,d+1);
        }
    }
}

int lca(int a,int b){
    if(depth[a] > depth[b])    swap(a, b);
    for(int i = logn - 1;i >= 0;i--){
        if(depth[b] -(1 << i) >= depth[a]){
            b = an[b][i];
        }
    }
    if(a == b){
        return a;
    }
    for(int i = logn - 1;i >= 0;i--){
        if(an[a][i] != an[b][i]){
            a = an[a][i];
            b = an[b][i];
        }
    }
    return an[a][0];
}

int main(){
    IOS;
    int n, m, s;
    cin >> n >> m >> s;
    for(int i = 0;i < n - 1;i++){
        int x, y;
        cin >> x >> y;
        tree[x].push_back(y);
        tree[y].push_back(x);
    }
    dfs(s, -1, 0);
    for(int i = 0;i < m;i++){
        int a, b;
        cin >> a >> b;
        cout << lca(a, b) << endl;
    }
    return 0;
}
```

[下载单独的 .cpp 源文件](./lca.cpp)
