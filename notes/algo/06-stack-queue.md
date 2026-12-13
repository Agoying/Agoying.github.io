# 第六课：栈与队列

## 一、复习：多源 BFS

多源 BFS 的核心：**把所有源点一次性压进队列的第一层**，再统一向外扩散。

- 相比「对每个源点各跑一次 BFS」，复杂度从 `O(k · n · m)` 降到 `O(n · m)`
- 因为每个点只会被第一次到达时的那一层更新，天然避免重复遍历

典型题：苹果腐烂 / 血色先锋队 / 火海蔓延，都是「多个起点同时开始扩散，求每个点的最短到达时间」。

```cpp
// 多源 BFS 骨架
queue<pair<int, int>> q;
vector<vector<int>> dist(n, vector<int>(m, -1));

for (每个源点 s) {
    dist[s.x][s.y] = 0;
    q.push(s);            // 全部作为第一层
}

while (!q.empty()) {
    auto [x, y] = q.front();
    q.pop();

    for (int d = 0; d < 4; d++) {
        int nx = x + dx[d], ny = y + dy[d];
        if (nx < 0 || nx >= n || ny < 0 || ny >= m) continue;
        if (dist[nx][ny] != -1) continue;          // 已经到过
        dist[nx][ny] = dist[x][y] + 1;
        q.push({nx, ny});
    }
}
```

## 二、`deque` 与 `queue`

```cpp
deque<int> dq;   // 双端队列：push_front / push_back / pop_front / pop_back
queue<int> q;    // 普通队列：push / pop / front / back
```

- `deque` 两头都能进出，既能当队列也能当栈用
- `queue` 先进先出
- 两者复杂度没有本质区别，做题可以优先 `deque`，但 `queue` 也要会用

## 三、例题：圆筒取球

### 题意

有一个水平放置的圆筒，初始为空，筒内小球严格按进入顺序排列。给出 `q` 次操作：

- `1 x c`：从**右端**放入 `c` 个写有整数 `x` 的小球
- `2 c`：从**左端**取出 `c` 个小球，输出这 `c` 个球上数字之和

保证 `2 c` 操作时筒内至少有 `c` 个球。

### 思路

「从左端出、从右端进」正是队列的先进先出。直接模拟：进队 `c` 次，出队 `c` 次并累加。

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(0);

    int q;
    cin >> q;

    queue<int> que;
    while (q--) {
        int op;
        cin >> op;

        if (op == 1) {
            int x, c;
            cin >> x >> c;
            for (int i = 0; i < c; i++) que.push(x);
        } else {
            int c;
            cin >> c;
            long long ans = 0;
            for (int i = 0; i < c; i++) {
                ans += que.front();
                que.pop();
            }
            cout << ans << "\n";
        }
    }
    return 0;
}
```

> 数据量大时逐个 `push` 会慢，可以用「把 `(x, c)` 整体入队」的写法，一次处理一批。

## 四、例题：最小栈

### 题意

维护一个栈，支持入栈、出栈，并能查询当前栈中最小值。

### 思路（重建辅助栈）

每次查询时，把原栈逐个弹出，同时维护一个「单调不增」的辅助栈：

```text
原栈：[3, 1, 4, 1, 5, 9]
辅助：[3, 1, 1]      // 入辅助栈的条件：比当前辅助栈顶更小或相等
```

这样辅助栈的栈顶就是最小值。查询完要把元素按原顺序放回去。

```cpp
stack<int> s, s2;

while (!s.empty()) {
    int now = s.top();
    s.pop();
    if (s2.empty() || now <= s2.top()) s2.push(now);
}
// 此时 s2.top() 就是最小值

cout << s2.top() << "\n";

while (!s2.empty()) {       // 注意：这样只能恢复「单调栈里的元素」
    s.push(s2.top());
    s2.pop();
}
```

⚠️ 上面这种「重建」写法会把栈恢复成 `[3, 1, 1]` 而不是原来的 `[3, 1, 4, 1, 5, 9]`，只适合「查询完就结束」的场合。

要真正支持连续操作，应该用**空间换时间**：另开一个辅助栈 `minStk`，入栈时把 `min(x, minStk.top())` 压进去，出栈时两个栈一起弹，查询 `minStk.top()` 就是 `O(1)`。

```cpp
stack<int> st, minStk;

void push(int x) {
    st.push(x);
    minStk.push(minStk.empty() ? x : min(minStk.top(), x));
}

void pop() {
    st.pop();
    minStk.pop();
}

int getMin() {
    return minStk.top();
}
```

### 变式：求最小值的下标

同值取最早入栈的那个。思路一样，只是辅助栈里存的是**下标**而不是值：

```text
原栈 s0：[3, 1, 4, 1, 5, 9]
辅助 s1：[0, 1, 3]      // 存的是下标，栈顶就是最小值所在位置
```

## 五、栈与队列怎么选

| 需求 | 选 |
|---|---|
| 先进先出、按顺序处理 | `queue` |
| 后进先出、括号匹配、撤销 | `stack` |
| 两头都要进出 | `deque` |
| 多源同时扩散、最短步数 | BFS + `queue` |

<details class="note-changes">
<summary>本篇改动（发布前校对）</summary>

1. 原文「广搜复习」下的代码只有 `vector<int> dist{n+1,-1}; queue<int> q;` 两行且没有逻辑，已换成可直接运行的多源 BFS 骨架（含 `dist` 初始化与四个方向的扩展）。
2. 原文「最小栈」的思路用一个辅助栈实现查询，但**恢复原栈的写法会把栈改坏**（弹出 `[3,1,4,1,5,9]` 后压回 `[3,1,1]`）。已明确指出这个坑，并补上「双栈 / 空间换时间」的正确写法。
3. 变式部分补了「辅助栈存下标」的说明，与原文思路一致，只是把结论写清楚。
4. 圆筒取球代码统一了 `#define` 宏，改成直接写 `ios::sync_with_stdio(false)`，并补了「按批入队」的优化提示。
5. 末尾补了一张「栈 / 队列怎么选」的小表（原文没有，属于整理时新增）。

</details>
