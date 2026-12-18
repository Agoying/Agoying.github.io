# KMP 字符串匹配

next 数组 + 线性匹配，输出模式串在文本串里出现的每个位置（0-based）。源文件：`KMP【模版】.cpp`

```cpp
#include <bits/stdc++.h>
using namespace std;
#define endl '\n'
#define ll long long
#define IOS ios::sync_with_stdio(false),cin.tie(0),cout.tie(0)

int n,m;
string p,s;
vector<int> init(const string& p){
    int n = p.size();
    vector<int> next(n,0);
    int j = 0;
    for(int i = 1;i < n;i++){
        while(j > 0 && p[i] != p[j]){
            j = next[j - 1];
        }
        if(p[i] == p[j]){
            j++;
            next[i] = j;
        }
    }
    return next;
}

vector<int> kmpSearch(const string& s,const string& p){
    int n = (int)p.size(), m = (int)s.size();
    vector<int> next = init(p);
    vector<int> res;
    int j = 0;
    for(int i = 0;i < m;i++){
        while(j > 0 && s[i] != p[j]){
            j = next[j - 1];
        }
        if(s[i] == p[j]){
            j++;
        }
        if(j == n){
            res.push_back(i - n + 1);
            j = next[j - 1];
        }
    }
    return res;
}
#include<bits/stdc++.h>
using namespace std;
int main(){
    IOS;

    cin >> n >> p >> m >> s;
    vector<int> res = kmpSearch(s,p);
    for(int i = 0;i < res.size();i++){
        cout << res[i] << " ";
    }
    return 0;
}
```

[下载单独的 .cpp 源文件](./kmp.cpp)

<details class="note-changes">
<summary>本篇改动（发布前校对）</summary>

1. `kmpSearch` 原来拿全局 `n`/`m`（输入里读的长度）当模式串/文本长度，改函数内取 `p.size()`、`s.size()`，长度对不上也不会越界。

</details>
