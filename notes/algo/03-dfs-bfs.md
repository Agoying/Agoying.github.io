# 第三课：DFS、BFS 与树

## 一、DFS 深度优先搜索

### 核心思想

沿着一条路径一直往下走，走不通再回溯到上一个位置，换一条分支继续。

常用实现：递归、栈。

适合的问题：连通块、网格搜索、树的遍历、回溯、排列组合、路径搜索。

### 基本模板

```cpp
void dfs(状态) {
    if (终止条件) {
        处理结果;
        return;
    }

    for (所有可能分支) {
        if (合法且未访问) {
            标记;
            dfs(新状态);
            取消标记;   // 回溯类问题才需要
        }
    }
}
```

### 网格 DFS 模板

```cpp
int dx[4] = {-1, 0, 1, 0};
int dy[4] = {0, 1, 0, -1};

void dfs(vector<vector<char>>& grid, int x, int y) {
    if (x < 0 || x >= n || y < 0 || y >= m || grid[x][y] == '0') return;

    grid[x][y] = '0';          // 原地标记成已访问

    for (int i = 0; i < 4; i++) {
        dfs(grid, x + dx[i], y + dy[i]);
    }
}
```

### 注意事项

- 访问后要立刻标记，否则会重复访问甚至死循环
- 回溯类问题记得恢复现场
- 递归太深会栈溢出
- 网格题常用「修改原数组」代替 `visited` 数组

## 二、BFS 广度优先搜索

### 核心思想

一层一层向外扩散，先到近的，再到远的。

常用实现：队列 `queue`。

适合的问题：无权图最短路、层序遍历、连通块、网格扩散、多源最短路。

### 基本模板

```cpp
queue<状态> q;
q.push(起点);
标记起点;

while (!q.empty()) {
    状态 cur = q.front();
    q.pop();

    if (到达终点) 处理结果;

    for (所有相邻状态) {
        if (合法且未访问) {
            标记;
            q.push(新状态);
        }
    }
}
```

### 注意事项

- 边权相同时，BFS 第一次到达某点就是最短步数
- **入队时就标记**，不要等出队再标记，否则会重复入队
- 需要步数时可以在队列里存 `{x, y, step}`，也可以按层处理
- BFS 的空间占用通常比 DFS 大

## 三、线性 DP 基础

### 核心思想

把问题拆成有顺序的子问题，用数组存子问题答案，当前状态由前面若干个状态转移来。

常见含义：`dp[i]` 表示「前 `i` 个元素 / 走到第 `i` 个位置 / 以第 `i` 个位置结尾」的最优值或方案数。

### 解题步骤

1. 定义状态：`dp[i]` 表示什么
2. 找转移：`dp[i]` 从哪些 `dp[j]` 来
3. 初始化：最小子问题的答案
4. 确定遍历顺序：保证用到的状态已经算过
5. 输出答案：通常是 `dp[n]` 或所有 `dp[i]` 的最值

### 一维模板

```cpp
vector<int> dp(n + 1, 0);
dp[0] = ...;

for (int i = 1; i <= n; i++) {
    dp[i] = ...;   // 由 dp[i-1]、dp[i-2] 等转移
}

cout << dp[n] << endl;
```

### 注意事项

- 状态定义不清楚，转移方程一定写错
- 初始化要覆盖边界和「不可达」
- 遍历顺序必须保证依赖的状态已经算完
- 数据范围大时用 `long long`
- 可以用滚动数组省空间，但别覆盖后面还要用的状态

## 四、课堂笔记：树的遍历

### 树形结构示意

```text
                  11
         21                 31
   12         22                 32      41
 1   2     3     4           5   6     7   8
```

### 基础定义

```cpp
const int N = 100000;
vector<vector<long long>> visited(N);   // 建图时用来存邻接表

struct TreeNode {
    int value;
    int root;
    vector<TreeNode*> children;
};
```

### 引用传参

```cpp
int x = 5;

int solve(int& x) {
    ++x;
    return 0;
}

// 调用 solve(x) 之后，x == 6
```

### 数组版遍历（左孩子右孩子）

```cpp
int lc[N], rc[N], val[N];
int number, root;

void dfs_pre(int u) {          // 先序：根 → 左 → 右
    if (!u) return;
    cout << val[u] << ' ';
    dfs_pre(lc[u]);
    dfs_pre(rc[u]);
}

void dfs_mid(int u) {          // 中序：左 → 根 → 右
    if (!u) return;
    dfs_mid(lc[u]);
    cout << val[u] << ' ';
    dfs_mid(rc[u]);
}

void dfs_post(int u) {         // 后序：左 → 右 → 根
    if (!u) return;
    dfs_post(lc[u]);
    dfs_post(rc[u]);
    cout << val[u] << ' ';
}
```

### 结构体指针版

```cpp
struct TreeNode {
    int value = 20;
    TreeNode* leftchild = nullptr;
    TreeNode* rightchild = nullptr;
    bool visited = false;
};

TreeNode* root = new TreeNode{20, nullptr, nullptr, false};
root->leftchild = new TreeNode{10, nullptr, nullptr, false};
root->rightchild = new TreeNode{30, nullptr, nullptr, false};

// root->leftchild->value  == 10
// root->rightchild->value == 30
```

### 访问语法

- `.` 用于对象：`a[1].name`
- `->` 用于指针：`root->value`

## 五、课堂笔记：网格 DFS 两题

### 岛屿数量

```cpp
int n, m;
int dx[4] = {-1, 0, 1, 0};
int dy[4] = {0, 1, 0, -1};

void dfs(vector<vector<char>>& grid, int x, int y) {
    if (x < 0 || x >= n || y < 0 || y >= m || grid[x][y] == '0') return;

    grid[x][y] = '0';

    for (int i = 0; i < 4; i++) {
        dfs(grid, x + dx[i], y + dy[i]);
    }
}

int numIslands(vector<vector<char>>& grid) {
    if (grid.empty()) return 0;
    n = grid.size();
    m = grid[0].size();

    int result = 0;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            if (grid[i][j] == '1') {
                result++;
                dfs(grid, i, j);
            }
        }
    }
    return result;
}
```

### 岛屿最大面积

```cpp
void dfs(vector<vector<int>>& grid, int x, int y, int& tmp) {
    if (x < 0 || x >= n || y < 0 || y >= m || grid[x][y] == 0) return;

    tmp++;
    grid[x][y] = 0;

    for (int i = 0; i < 4; i++) {
        dfs(grid, x + dx[i], y + dy[i], tmp);
    }
}

int maxAreaOfIsland(vector<vector<int>>& grid) {
    if (grid.empty()) return 0;
    n = grid.size();
    m = grid[0].size();

    int area = 0;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            if (grid[i][j] == 1) {
                int tmp = 0;
                dfs(grid, i, j, tmp);
                area = max(area, tmp);
            }
        }
    }
    return area;
}
```

## 六、课堂笔记：BFS 求面积

```cpp
int bfs(vector<vector<int>>& grid, int x, int y) {
    queue<pair<int, int>> q;
    q.push({x, y});
    grid[x][y] = 0;

    int area = 0;

    while (!q.empty()) {
        int cur_x = q.front().first;
        int cur_y = q.front().second;
        q.pop();

        area++;

        for (int i = 0; i < 4; i++) {
            int nx = cur_x + dx[i];
            int ny = cur_y + dy[i];

            if (nx >= 0 && nx < n && ny >= 0 && ny < m && grid[nx][ny] == 1) {
                grid[nx][ny] = 0;      // 入队时立即标记
                q.push({nx, ny});
            }
        }
    }

    return area;
}
```

## 七、课堂笔记：`queue` 与 `pair`

```text
pair 是最小的「组合容器」，里面装两个值。
pair<int, int> 常用来表示一个坐标。

queue 先进先出：
push   压入队尾
pop    弹出队头（不返回值）
front  查看队头
back   查看队尾
empty  是否为空
size   元素个数
```

```cpp
queue<int> s;
s.push(1);
s.size();    // 1
s.empty();   // false

s.front();   // 查看队头
s.pop();     // 弹出队头
```

## 八、课堂笔记：线性 DP 两例

### 矩阵走法

题目：`n × m` 的矩阵，从左上角走到右下角，每次只能向下或向右走一格，求走法数。

```text
dp[i][j] = dp[i - 1][j] + dp[i][j - 1]
```

### niconiconi 字符串 DP

三种模式串分别价值 `a`、`b`、`c`：

```text
A：4 个字符   nico
B：6 个字符   niconi
C：10 个字符  niconiconi
```

转移：

```text
dp[i] = max(dp[i], dp[i - 4]  + a)   // 若 s[i-4, i)  == "nico"
dp[i] = max(dp[i], dp[i - 6]  + b)   // 若 s[i-6, i)  == "niconi"
dp[i] = max(dp[i], dp[i - 10] + c)   // 若 s[i-10, i) == "niconiconi"
```

```cpp
vector<long long> dp(s.size() + 1, 0);

for (int i = 1; i <= (int)s.size(); i++) {
    if (i >= 4  && s.substr(i - 4,  4)  == "nico")       dp[i] = max(dp[i], dp[i - 4]  + a);
    if (i >= 6  && s.substr(i - 6,  6)  == "niconi")     dp[i] = max(dp[i], dp[i - 6]  + b);
    if (i >= 10 && s.substr(i - 10, 10) == "niconiconi") dp[i] = max(dp[i], dp[i - 10] + c);
}

cout << dp[s.size()] << endl;
```

滚动数组版（只保留最近 11 个状态）：

```cpp
vector<long long> dp(11, 0);

for (int i = 1; i <= (int)s.size(); i++) {
    long long now = dp[(i - 1) % 11];
    if (i >= 4  && s.substr(i - 4,  4)  == "nico")       now = max(now, dp[(i - 4)  % 11] + a);
    if (i >= 6  && s.substr(i - 6,  6)  == "niconi")     now = max(now, dp[(i - 6)  % 11] + b);
    if (i >= 10 && s.substr(i - 10, 10) == "niconiconi") now = max(now, dp[(i - 10) % 11] + c);
    dp[i % 11] = now;
}

cout << dp[s.size() % 11] << endl;
```

<details class="note-changes">
<summary>本篇改动（发布前校对）</summary>

1. 原文「bool 和数组：有内容为 true，空为 false」不成立——C++ 的数组没有真值判断。已删除该说法（数组退化成指针时非空即非 `nullptr`，和「有没有内容」无关）。
2. niconiconi 一例原文写「A：4bit / B：6bit / C：10bit」，实际是 4/6/10 个**字符**，已改为字符数。
3. 课堂代码里 `struct Treenode { int value; int root; ... }` 的 `root` 字段没用到，保留但把结构体名统一为 `TreeNode`，与后文一致。
4. 网格 DFS 与 BFS 的代码补上了 `if (grid.empty()) return 0;` 的空输入保护（原文直接取 `grid[0].size()`）。
5. BFS 求面积处补了一句注释「入队时立即标记」，与前面注意事项呼应。

</details>
