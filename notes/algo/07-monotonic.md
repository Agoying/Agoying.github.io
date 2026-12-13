# 第七课：单调栈、单调队列与优先队列

## 一、复习：多源 BFS（血色先锋队）

**题意**：`n × m` 的矩阵里有 `a` 个感染源，每过一个小时向四邻扩散一格；给出 `b` 个领主的位置，按输入顺序输出他们被感染的时间（在感染源上则为 0）。

**思路**：把所有感染源当作第一层压进队列，跑一遍多源 BFS，`dist` 就是感染时间。

```cpp
#include <bits/stdc++.h>
using namespace std;

int dx[4] = {0, 1, 0, -1};
int dy[4] = {-1, 0, 1, 0};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(0);

    int n, m, a, b;
    cin >> n >> m >> a >> b;

    vector<vector<int>> dist(n, vector<int>(m, -1));
    queue<pair<int, int>> q;

    for (int i = 0; i < a; i++) {
        int x, y;
        cin >> x >> y;
        --x; --y;                 // 输入是 1-based，转成 0-based
        dist[x][y] = 0;
        q.push({x, y});
    }

    while (!q.empty()) {
        auto [x, y] = q.front();
        q.pop();

        for (int i = 0; i < 4; i++) {
            int nx = x + dx[i], ny = y + dy[i];
            if (nx < 0 || nx >= n || ny < 0 || ny >= m) continue;
            if (dist[nx][ny] != -1) continue;

            dist[nx][ny] = dist[x][y] + 1;
            q.push({nx, ny});
        }
    }

    while (b--) {
        int x, y;
        cin >> x >> y;
        cout << dist[x - 1][y - 1] << "\n";
    }
    return 0;
}
```

## 二、复习：最大栈（日志分析）

**题意**：三种操作——`0 x` 入栈 `x`，`1` 出栈，`2` 查询当前栈内最大值；栈空时查询输出 0。

**思路**：和「最小栈」对称，辅助栈维护前缀最大值，查询 `O(1)`。

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(0);

    int n;
    cin >> n;

    stack<int> st, mx;       // mx.top() 是当前栈的最大值

    while (n--) {
        int op;
        cin >> op;

        if (op == 0) {
            int x;
            cin >> x;
            st.push(x);
            mx.push(mx.empty() ? x : max(mx.top(), x));
        } else if (op == 1) {
            if (!st.empty()) {
                st.pop();
                mx.pop();
            }
        } else {
            cout << (mx.empty() ? 0 : mx.top()) << "\n";
        }
    }
    return 0;
}
```

## 三、单调栈

### 模板题 P5788

**题意**：给出数列 `a[1..n]`，求每个位置**右侧第一个比它大的元素的下标**，不存在输出 0。

**思路**：维护一个「下标栈」，栈内元素对应的值单调递减。新元素进来时，把所有比它小的栈顶弹掉，被弹掉的元素，答案就是当前下标。

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(0);

    int n;
    cin >> n;

    vector<int> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];

    vector<int> ans(n + 1, 0);
    stack<int> st;                 // 存下标

    for (int i = 1; i <= n; i++) {
        while (!st.empty() && a[st.top()] < a[i]) {
            ans[st.top()] = i;     // i 就是它右边第一个更大的位置
            st.pop();
        }
        st.push(i);
    }

    for (int i = 1; i <= n; i++) cout << ans[i] << " \n"[i == n];
    return 0;
}
```

要点：

- 栈里存**下标**，比较时用 `a[st.top()]`
- 每个元素最多进栈、出栈各一次，总复杂度 `O(n)`
- 求「右侧第一个更大」用递减栈；求「右侧第一个更小」把比较号反向即可

### 同类：仰望奶牛

**题意**：每头奶牛向右看，求最近的、比它高的那头牛的编号。

和模板题完全一样，只是输出「下标」而不是 0：

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(0);

    int n;
    cin >> n;

    vector<int> h(n + 1), res(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> h[i];

    stack<int> st;
    for (int i = 1; i <= n; i++) {
        while (!st.empty() && h[st.top()] < h[i]) {
            res[st.top()] = i;
            st.pop();
        }
        st.push(i);
    }

    for (int i = 1; i <= n; i++) cout << res[i] << " \n"[i == n];
    return 0;
}
```

## 四、单调队列

### 模板题 P1886 滑动窗口

**题意**：长度为 `n` 的序列，窗口大小 `k` 从左往右滑，每次输出窗口内的最小值与最大值。

**思路**：维护一个**下标**的双端队列，队列里的下标对应值单调递增（求最小值时）。

- 新元素入队前，把队尾所有比它大的弹掉（它们不可能再成为答案）
- 队首如果已经滑出窗口（下标 `<= i - k`），从队首弹出
- 此时队首就是窗口最小值

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(0);

    int n, k;
    cin >> n >> k;

    vector<int> a(n + 1);
    for (int i = 1; i <= n; i++) cin >> a[i];

    // 最小值
    deque<int> dq;
    for (int i = 1; i <= n; i++) {
        while (!dq.empty() && a[dq.back()] >= a[i]) dq.pop_back();
        dq.push_back(i);
        if (dq.front() <= i - k) dq.pop_front();
        if (i >= k) cout << a[dq.front()] << " ";
    }
    cout << "\n";

    // 最大值：把比较号反过来
    dq.clear();
    for (int i = 1; i <= n; i++) {
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (dq.front() <= i - k) dq.pop_front();
        if (i >= k) cout << a[dq.front()] << " ";
    }
    cout << "\n";
    return 0;
}
```

## 五、优先队列

### 合并果子（P1090）

**题意**：`n` 堆果子，每次合并两堆，消耗等于两堆重量之和；求合并成一堆的最小总消耗。

**思路**：每次取最小的两堆合并（哈夫曼思想），用**小根堆**维护。

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(0);

    int n;
    cin >> n;

    priority_queue<int, vector<int>, greater<int>> pq;   // 小根堆
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        pq.push(x);
    }

    long long ans = 0;
    while (pq.size() > 1) {
        int a = pq.top(); pq.pop();
        int b = pq.top(); pq.pop();
        ans += a + b;
        pq.push(a + b);
    }

    cout << ans << "\n";
    return 0;
}
```

`priority_queue<int>` 默认是**大根堆**；要小根堆得写成 `priority_queue<int, vector<int>, greater<int>>`。

## 六、三种结构的区别

| 结构 | 解决的问题 | 复杂度 |
|---|---|---|
| 单调栈 | 找「左/右第一个更大/更小」 | `O(n)` |
| 单调队列 | 滑动窗口最值 | `O(n)` |
| 优先队列 | 动态取最值（不断插入删除） | 单次 `O(log n)` |

<details class="note-changes">
<summary>本篇改动（发布前校对）</summary>

1. 原文「血色先锋队」把方向数组写成 `int dx = {0, 1, 0, -1};`（漏了 `[4]`，编译不过），且输入是 1-based 却直接当 0-based 用。已修正为 `int dx[4]` 并做了 `--x; --y;` 的坐标转换。
2. 原文「最大栈」的代码有多处编译错误：`int s; cin >> s;` 后再 `if (s == "0 X")`（`int` 不能和字符串比）、`q.push(x)` 里 `q` 未定义、查询分支没有输出。已按题意重写为双栈实现。
3. 单调栈模板原文先 `vector<int> nums(n);` 后 `cin >> n;`（`n` 未初始化），且 `res` 存的是**值**而不是**下标**，与 P5788 要求的下标不符。已修正，并保留「栈存下标」的注释。
4. 「单调队列」原文件是空的（0 字节），已按课堂进度补上 P1886 的完整实现。
5. 「仰望奶牛」原文 `cout << res[i] + 1`，但 `res` 存的是 0-based 下标、题目要 1-based 编号；且没有 `return 0`。已改为存 1-based 下标、直接输出。
6. 合并果子改用 `ios::sync_with_stdio(false)` 替代宏，并补「大根堆 vs 小根堆」的说明。

</details>
