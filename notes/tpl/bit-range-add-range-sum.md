# 树状数组 3：区间加、区间和

开两棵树（tree1 存 d、tree2 存 d×下标），前缀和 = s×Σd − Σ(d×i)。源文件：`【模板】树状数组 3 ：区间修改，区间查询.cpp`

```cpp
#include<bits/stdc++.h>
using namespace std;
#define endl '\n'
#define int long long
#define IOS ios::sync_with_stdio(false),cin.tie(0),cout.tie(0)
const int N = 1e6 + 10;
int tree1[N], tree2[N];
int n, q;

inline int lowbit(int x) {
    return x & (-x);
}

void add(int *tree, int s, int val) {
    while (s <= n) {
        tree[s] += val;
        s += lowbit(s);
    }
}

int query(int *tree, int s) {
    int res = 0;
    while (s > 0) {
        res += tree[s];
        s -= lowbit(s);
    }
    return res;
}

void range_add(int l, int r, int x) {
    add(tree1, l, x);
    add(tree1, r + 1, -x);
    add(tree2, l, x * l);
    add(tree2, r + 1, -x * (r + 1));
}

int pre_query(int s) {
    return query(tree1, s) * s - query(tree2, s);
}

int range_query(int l, int r) {
    return pre_query(r) - pre_query(l - 1);
}

signed main() {
    IOS;
    cin >> n >> q;
    for (int i = 1; i <= n; i++) {
        tree1[i] = tree2[i] = 0;
    }
    for (int i = 1; i <= n; i++) {
        int x;
        cin >> x;
        range_add(i, i, x);
    }
    while (q--) {
        int op;
        cin >> op;
        if (op == 1) {
            int l, r, x;
            cin >> l >> r >> x;
            range_add(l, r, x);
        } else {
            int l, r;
            cin >> l >> r;
            cout << range_query(l, r) << '\n';
        }
    }
    return 0;
}
```

[下载单独的 .cpp 源文件](./bit-range-add-range-sum.cpp)
