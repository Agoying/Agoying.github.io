# 树状数组 2：区间加、单点查

差分数组放进树状数组：区间加就改两个点，单点查就是前缀和。源文件：`【模板】 树状数组 2 ：区间修改，单点查询.cpp`

```cpp
#include <iostream>      // 标准输入输出（cin/cout）
#include <fstream>       // 文件流操作（ifstream/ofstream）
#include <sstream>       // 字符串流（istringstream/ostringstream）
#include <iomanip>       // 格式化控制（setw/setprecision）
#include <string>        // 字符串类（std::string）
#include <cstring>       // C风格字符串操作（strcpy/strlen）
#include <vector>        // 动态数组
#include <list>          // 双向链表
#include <map>           // 有序键值对容器
#include <unordered_map> // 哈希键值对容器
#include <set>           // 有序集合
#include <unordered_set> // 哈希集合
#include <queue>         // 队列（FIFO）
#include <stack>         // 栈（LIFO）
#include <algorithm>     // 通用算法（sort/find）
#include <iterator>      // 迭代器支持
#include <cmath>         // 数学函数（sin/sqrt）
#include <complex>       // 复数运算
#include <random>        // 随机数生成
#include <numeric>       // 数值运算（accumulate）
#include <memory>        // 智能指针（shared_ptr/unique_ptr）
#include <utility>       // 通用工具（pair/move）
#include <tuple>         // 元组（tuple）
#include <functional>    // 函数对象（function/bind）
#include <chrono>        // 时间库（高精度时钟）
#include <ctime>         // C风格时间（time/localtime）
#include <thread>        // 多线程支持
#include <mutex>         // 互斥锁
#include <atomic>        // 原子操作
#include <future>        // 异步任务
#include <exception>     // 异常基类
#include <stdexcept>     // 标准异常（runtime_error）
#include <typeinfo>      // 类型信息（typeid）
#include <limits>        // 数值类型限制（numeric_limits）
// 传统C头文件（兼容模式）
#include <cstdio>        // printf/scanf
#include <cstdlib>       // malloc/rand
#include <cassert>       // 断言宏
using namespace std;
#define endl '\n'
#define int long long
#define IOS ios::sync_with_stdio(false),cin.tie(0),cout.tie(0)


const int N = 1e6 + 10;
int diff[N];
int tree[N];
int n, q;

inline int lowbit(int x) {
    return x & (-x);
}

void add(int s, int val) {
    while (s <= n) {
        tree[s] += val;
        s += lowbit(s);
    }
}

int query(int s) {
    int res = 0;
    while (s > 0) {
        res += tree[s];
        s -= lowbit(s);
    }
    return res;
}

signed main(){
    IOS;
    cin >> n >> q;
    memset(tree, 0, sizeof(tree));
    memset(diff, 0, sizeof(diff));

    int prev = 0;
    for (int i = 1; i <= n; ++i) {
        int x;
        cin >> x;
        diff[i] = x - prev;
        add(i, diff[i]);
        prev = x;
    }

    while (q--) {
        int op;
        cin >> op;
        if (op == 1) {
            int l, r, x;
            cin >> l >> r >> x;
            add(l, x);
            add(r + 1, -x);
        } else {
            int i;
            cin >> i;
            cout << query(i) << '\n';
        }
    }
    return 0;
}
```

[下载单独的 .cpp 源文件](./bit-range-add-point-query.cpp)
