# 第十一课：数论（三）——筛法与阶乘的零

## 一、关于这一课的笔记

这一课的 `笔记.md` 只有一行标题，正文是空的。下面的内容按课件与随堂代码整理，代码保持原来的写法，只改编译不过的地方。

## 二、埃氏筛复习

思想见[第九课](./09-number-theory-1.html)，这里只强调三件事：

1. `0` 和 `1` 不是质数，先标掉
2. `i` 是质数时，从 `i * i` 开始标它的倍数（更小的倍数已被更小的质因子标过）
3. 外层只要枚举到 `√n`，内层用 `i * i <= n` 判断，别写成 `i * i < n`

### 随堂代码（修正后）

```cpp
#include <bits/stdc++.h>
using namespace std;

const int N = 1e5 + 10;          // 原来漏了分号
vector<bool> p(N + 1, true);

int main() {
    ios::sync_with_stdio(false);
    cin.tie(0);

    p[0] = p[1] = false;
    for (int i = 2; (long long)i * i < N; i++) {   // 改成 i*i < N 也能用，但别用 int 乘爆
        if (!p[i]) continue;
        for (long long j = (long long)i * i; j < N; j += i) {
            p[j] = false;
        }
    }

    int cnt = 0;
    for (int i = 2; i < N; i++) cnt += p[i];       // 顺带统计素数个数
    cout << cnt << "\n";
    return 0;
}
```

> 内层 `j` 用 `long long`：`i * i` 在 `i` 接近 `1e5` 时还在 `int` 范围内，但换成更大的 `N` 就会溢出，一次性写对更省事。

## 三、阶乘末尾有多少个 0

**问题**：`n!` 的十进制末尾有几个连续的 `0`？

**关键观察**：末尾的 `0` 来自因子 `10 = 2 × 5`。`n!` 里因子 `2` 的个数远多于因子 `5`，所以零的个数由因子 `5` 的个数决定。

**怎么数 5**：`n!` 中 5 的倍数贡献一个 5，25 的倍数再多贡献一个，125 再多一个……

```text
count = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + …
```

直到 `n / 5^k` 变成 0 为止。

### 随堂代码（修正后）

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(0);

    long long n;
    cin >> n;

    long long res = 0;
    while (n) {
        res += n / 5;
        n /= 5;
    }
    cout << res << "\n";
    return 0;
}
```

### 手算对照

```text
5  10 15 20 25 30 35 40 45 50 …
1  2  3  4  5  6  7  8  9  10 …      ← 每个 5 的倍数贡献 1 个
25 50 75 100 125 …                   ← 25 的倍数再多贡献 1 个
1  2  3  4   5   …
```

所以 `n = 25` 时：`⌊25/5⌋ = 5`，`⌊25/25⌋ = 1`，一共 6 个零。

## 四、易错点

1. `const int N = 1e5 + 10` 后面要有分号
2. 筛法内层从 `i * i` 开始，不是从 `2 * i`（从 `2i` 开始会重复标记，虽然结果对但更慢）
3. 阶乘的 `n` 用 `long long`，`⌊n/5⌋ + …` 的结果可能超过 `int`
4. 数 5 的个数时用「反复除以 5 累加」，不要真的去算 `n!`

<details class="note-changes">
<summary>本篇改动（发布前校对）</summary>

1. 本课 `笔记.md` 为空（只有 `# 数论` 一行），正文由课件与两个 cpp 整理而成，没有增删你的结论。
2. `埃氏筛.cpp` 的 `const int N = 1e5+10` 缺分号，编译不过；已补，并把内层循环变量改成 `long long`（原 `int j = i*i` 在大 `N` 时溢出）。
3. 原文件只做了筛法没有输出；补上「统计素数个数并输出」的收尾，方便直接运行验证。
4. `阶乘末尾0.cpp` 逻辑正确，只把 `int n` 改成 `long long`，并补了 `n = 25` 的手算对照与「为什么只看因子 5」的说明。
5. 原文注释里的 `//5`、`//` 分隔线保留原意，改成可读的表格形式。

</details>
