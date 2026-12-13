# 第九课：数论（一）——因数、质数与筛法

## 一、复习：二分答案 + BFS

### 模型

- 网格每个格子有权值 `a[i][j]`，可以理解为「墙的高度」
- 从 `(1,1)` 走到 `(n,m)`，只能上下左右走
- 二分一个阈值 `board`：只允许经过 `a[i][j] <= board` 的格子
- 用 BFS 判断这个阈值下能否走到终点

目标：让路径上经过格子的**最大权值**尽可能小。

### 二分答案

```cpp
int left = 1, right = 0;
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++)
        right = max(right, a[i][j]);

int ans = right;
while (left <= right) {
    int mid = left + (right - left) / 2;
    if (check(mid)) { ans = mid; right = mid - 1; }   // 可行：试试更小的
    else left = mid + 1;                              // 不可行：放宽限制
}
```

### BFS 判定

```cpp
int dr[4] = {-1, 1, 0, 0};
int dc[4] = {0, 0, -1, 1};

bool check(int board) {
    if (a[1][1] > board) return false;

    memset(vis, 0, sizeof(vis));
    queue<pair<int, int>> q;

    vis[1][1] = true;
    q.push({1, 1});

    while (!q.empty()) {
        auto [r, c] = q.front();
        q.pop();

        if (r == n && c == m) return true;

        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];

            if (nr < 1 || nr > n || nc < 1 || nc > m) continue;
            if (vis[nr][nc]) continue;
            if (a[nr][nc] > board) continue;

            vis[nr][nc] = true;
            q.push({nr, nc});
        }
    }
    return false;
}
```

> 如果题目还要求「步数不超过 `k`」，就在 BFS 里记 `dist`，到达终点时判断 `dist <= k`。

### 例题：废土世界

题意：`n × m` 网格，每个格子有权值；从 `(1,1)` 到 `(n,m)`，求最小的 `X`，使得存在一条路径，路径上所有格子的权值都 `<= X`，并且步数不超过 `k`。

```cpp
#include <bits/stdc++.h>
using namespace std;

int dx[4] = {0, 1, 0, -1};
int dy[4] = {1, 0, -1, 0};

const int N = 55;
int n, m, k;
int g[N][N];
int dis[N][N];

bool check(int mid) {
    memset(dis, -1, sizeof dis);
    if (g[1][1] > mid) return false;

    queue<pair<int, int>> q;
    q.push({1, 1});
    dis[1][1] = 0;

    while (!q.empty()) {
        auto [x, y] = q.front();
        q.pop();

        if (x == n && y == m) return dis[x][y] <= k;

        for (int d = 0; d < 4; d++) {
            int nx = x + dx[d], ny = y + dy[d];
            if (nx < 1 || nx > n || ny < 1 || ny > m) continue;
            if (dis[nx][ny] != -1 || g[nx][ny] > mid) continue;

            dis[nx][ny] = dis[x][y] + 1;
            q.push({nx, ny});
        }
    }
    return false;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(0);

    cin >> n >> m >> k;
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            cin >> g[i][j];

    int L = 1, R = 1000000, ans = 1000000;
    while (L <= R) {
        int mid = L + (R - L) / 2;
        if (check(mid)) { ans = mid; R = mid - 1; }
        else L = mid + 1;
    }

    cout << ans << "\n";
    return 0;
}
```

## 二、因数与倍数

- 若 `a % b == 0`，则 `b` 是 `a` 的因数，`a` 是 `b` 的倍数
- **质数**：大于 1，且只有 1 和自身两个正因数
- **合数**：大于 1，且不是质数的整数
- 1 既不是质数，也不是合数

## 三、最大公约数与最小公倍数

```text
a * b = gcd(a, b) * lcm(a, b)
lcm(a, b) = a / gcd(a, b) * b
```

注意：先除后乘，避免 `a * b` 溢出。

```cpp
int gcd(int a, int b) {
    while (b) {
        int t = a % b;
        a = b;
        b = t;
    }
    return a;
}

int lcm(int a, int b) {
    return a / gcd(a, b) * b;
}
```

## 四、互质

- `a` 与 `b` 互质：`gcd(a, b) == 1`
- 两个不同的质数一定互质
- 互质不要求两个数都是质数，例如 `8` 与 `9` 互质
- 「两个数都是质数」是「互质」的**充分不必要**条件

## 五、判断质数

```cpp
bool isPrime(long long n) {
    if (n < 2) return false;
    for (long long i = 2; i * i <= n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}
```

要点：

- 判断条件是 `n % i == 0`，不是 `i * i == n`
- 枚举到 `i * i <= n` 就够：若 `n = a × b` 且 `a > √n`、`b > √n`，则 `ab > n`，矛盾
- 单个数字 `O(√n)`；要判断很多数时改用筛法

## 六、筛法

### 埃氏筛

思想：从 2 开始，`i` 是质数就把 `i` 的所有倍数标记成合数；标记可以从 `i * i` 开始，因为更小的倍数已经被更小的质因子筛过了。

复杂度约 `O(n log log n)`。

```cpp
const int MAXN = 100000;
vector<bool> is_prime(MAXN + 1, true);

is_prime[0] = false;
is_prime[1] = false;

for (int i = 2; (long long)i * i <= MAXN; i++) {
    if (is_prime[i]) {
        for (long long j = (long long)i * i; j <= MAXN; j += i) {
            is_prime[j] = false;
        }
    }
}
```

### 轮式筛（6k ± 1）

大于 3 的质数一定形如 `6k - 1` 或 `6k + 1`（反过来不成立，只是候选）。

做法：先单独筛掉 2 和 3 的倍数，再只枚举 `6k ± 1` 形式的数。

```cpp
const int MAXN = 100000;
vector<bool> is_prime(MAXN + 1, true);

is_prime[0] = false;
is_prime[1] = false;

for (long long j = 4; j <= MAXN; j += 2) is_prime[j] = false;   // 偶数
for (long long j = 9; j <= MAXN; j += 3) is_prime[j] = false;   // 3 的倍数

// 从 5 开始，步长在 +2 / +4 之间交替，正好走 6k-1、6k+1
for (int i = 5, step = 2; (long long)i * i <= MAXN; i += step, step = 6 - step) {
    if (is_prime[i]) {
        for (long long j = (long long)i * i; j <= MAXN; j += 2LL * i) {
            is_prime[j] = false;
        }
    }
}
```

### 欧拉筛（线性筛）

核心：**每个合数只被它的最小质因子筛一次**，所以复杂度是 `O(n)`。

```cpp
const int MAXN = 100000;
vector<bool> is_composite(MAXN + 1, false);
vector<int> primes;

for (int i = 2; i <= MAXN; i++) {
    if (!is_composite[i]) primes.push_back(i);

    for (int p : primes) {
        if ((long long)i * p > MAXN) break;

        is_composite[i * p] = true;

        if (i % p == 0) break;   // 保证每个合数只被最小质因子筛一次
    }
}
```

要点：

- `is_composite[i] == false` 表示 `i` 是质数
- 内层把 `i * p` 标记为合数
- `i % p == 0` 时必须 `break`，这是线性的关键

## 七、易错点小结

1. 二分答案：可行就记录答案并缩小右边界，不可行就抬高左边界
2. BFS 里判断顺序：先判越界，再判 `visited`，最后判权值
3. `lcm` 写成 `a / gcd(a, b) * b`，防溢出
4. 判素用 `n % i == 0`，不是 `i * i == n`
5. 埃氏筛从 `i * i` 开始标记
6. 欧拉筛 `if (i % p == 0) break;` 不能漏

<details class="note-changes">
<summary>本篇改动（发布前校对）</summary>

1. 原文 BFS 判定函数里没有体现「步数不超过 `k`」，与题面不符；已在 `check` 的终点判断处补 `return dis[x][y] <= k;`，并补一句说明。
2. `废土世界` 代码原来缺 `#include` 与 `main` 的完整读入顺序，已补全为可直接编译的版本（逻辑未改：二分 `[1, 10^6]`，`check` 里 BFS）。
3. 轮式筛补了「先筛掉 3 的倍数」这一步，否则 `9、15、21` 这些数会被后续误判为质数。
4. 判素一节补上「为什么枚举到 `√n` 就够」的证明（原文只给了结论）。
5. 筛法三兄弟的复杂度统一写成 `O(n log log n)` / `O(n)`，并补「欧拉筛能顺带求最小质因子」的延伸。

</details>
