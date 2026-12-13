# 第十课：数论（二）——筛法例题与同余

## 一、复习：筛法模板

埃氏筛与欧拉筛的完整写法见[第九课](./09-number-theory-1.html)，这里只强调选择：

- 埃氏筛：代码短、好写，合数会被重复标记，`O(n log log n)`
- 欧拉筛：每个合数只标一次，`O(n)`，还能顺带求最小质因子

## 二、例题：平方倍数

**题意**：给定 `n`，求最小的正整数 `m`，使得 `n × m` 是一个完全平方数。

**思路**：把 `n` 质因数分解

```text
n = p1^c1 · p2^c2 · ... · pk^ck
```

要让 `n × m` 是完全平方数，每个质因子的指数都必须是偶数。所以：

- 指数 `ci` 是偶数：这个质因子不用补
- 指数 `ci` 是奇数：`m` 里必须补一个 `pi`

于是 `m` = 所有「指数为奇数的质因子」之积。

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(0);

    long long n;
    cin >> n;

    long long m = 1;
    for (long long i = 2; i * i <= n; i++) {
        if (n % i) continue;

        int cnt = 0;
        while (n % i == 0) { n /= i; cnt++; }

        if (cnt & 1) m *= i;      // 指数为奇数，补一个
    }
    if (n > 1) m *= n;            // 剩下的大质因子，指数为 1

    cout << m << "\n";
    return 0;
}
```

## 三、例题：无尽星域（P17840）

**题意**：区域编号为 `1, 2, 3, …`。两个不同区域 `i`、`j` 可以互相通行，当且仅当 `i × j` 是完全平方数。给定起点 `s` 与终点 `t`，求最少经过几个区域（起点不计）。

**思路**：定义 `f(x)` = 把 `x` 质因数分解后，**指数为奇数的质因子**之积。

```text
i × j 是完全平方数  ⟺  f(i) == f(j)
```

因为 `i × j` 的每个质因子指数都要是偶数，等价于 `i` 和 `j` 在每个质因子上的奇偶性相同。

所以：

- `s == t`：答案是 0
- `f(s) == f(t)`：一步直达，答案是 1
- 否则永远到不了，输出 `-1`

```cpp
#include <bits/stdc++.h>
using namespace std;

long long f(long long x) {
    long long res = 1;
    for (long long i = 2; i * i <= x; i++) {
        if (x % i) continue;

        int cnt = 0;
        while (x % i == 0) { x /= i; cnt++; }

        if (cnt & 1) res *= i;
    }
    if (x > 1) res *= x;
    return res;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(0);

    int T;
    cin >> T;

    while (T--) {
        long long s, t;
        cin >> s >> t;

        if (s == t) cout << 0 << "\n";
        else if (f(s) == f(t)) cout << 1 << "\n";
        else cout << -1 << "\n";
    }
    return 0;
}
```

> 课堂例题只到「判断能否相通」，这里的结论与样例一致：`1 1 → 0`，`2 8 → 1`，`2 3 → -1`。

## 四、同余与取模

- 定义：`a ≡ b (mod p)` 当且仅当 `p | (a - b)`，也就是 `a - b` 能被 `p` 整除
- 读法：`a` 同余于 `b`，模 `p`
- 等价说法：`a mod p == b mod p`

C++ 的 `%` 是**取余**，负数会得到负结果，与数学上的 `mod` 不同。要得到数学意义的非负余数：

```cpp
((a % p) + p) % p
```

## 五、欧拉函数

`φ(n)` 表示 `1 ~ n` 中与 `n` 互质的数的个数。

$$\varphi(n) = n \cdot \prod_{p \mid n}\left(1 - \frac{1}{p}\right)$$

这里的 `p` 取遍 `n` 的所有质因数。特例：`n` 是质数时 `φ(n) = n - 1`。

积性：若 `gcd(a, b) = 1`，则 `φ(ab) = φ(a) · φ(b)`。

```cpp
long long phi(long long x) {
    long long res = x;
    for (long long i = 2; i * i <= x; i++) {
        if (x % i == 0) {
            res = res / i * (i - 1);       // 先除后乘，防溢出
            while (x % i == 0) x /= i;
        }
    }
    if (x > 1) res = res / x * (x - 1);
    return res;
}
```

## 六、欧拉定理与费马小定理

**欧拉定理**：若 `gcd(a, n) = 1`，则

$$a^{\varphi(n)} \equiv 1 \pmod n$$

常见用途：把很大的指数按 `φ(n)` 的周期缩小。

**费马小定理**（`p` 为质数且 `gcd(a, p) = 1`）：

$$a^{p-1} \equiv 1 \pmod p$$

两边同乘 `a` 得到 `a^p ≡ a (mod p)`，这个形式不要求 `gcd(a, p) = 1`，只要 `p` 是质数。

**求逆元**：`p` 为质数时，`a` 的逆元是 `a^(p-2) mod p`，用快速幂算。

完整推导与更多定理（威尔逊、裴蜀、exgcd）见[C++ 笔记·数论](/notes/cpp/shulun.html)，中国剩余定理解题见[CRT 笔记](/notes/cpp/crt.html)。

<details class="note-changes">
<summary>本篇改动（发布前校对）</summary>

1. 「平方倍数」原文思路从「已知任意一个数 m」开始，前后对象混乱（把 `m`、`n`、`k` 的指数写混）。已改写为「按质因子指数的奇偶性补因子」，并给出可直接跑的代码。
2. 「无尽星域」原文说「对于完全平方数 p，一定有 p = a1^cnt1 · …」并试图证明 `m = n`，方向不对。已改为标准结论：`i × j` 为完全平方 ⟺ `f(i) == f(j)`，并给出样例对应的三种答案（0 / 1 / -1）。
3. 「欧拉定理」原文写成 `a^{φ(p)} ≡ 1 (mod p)`，模数与指数都用了 `p`；正确形式是 `a^{φ(n)} ≡ 1 (mod n)`。这里的 `p` 已改为 `n`（同一条错误也出现在已发布的[数论笔记](/notes/cpp/shulun.html)，一并修正）。
4. 欧拉函数「若 n 为质数，则 φ(n) = φ(n-1)」是错的，应为 `φ(n) = n - 1`。
5. 原文在这节末尾断句在「常见用途：把很大的数按」，已补完，并把费马小定理、逆元一并收进来。
6. 补了 C++ 取余与数学取模的差别及 `((a % p) + p) % p` 写法（原文在别处提过，这里给出可直接抄的式子）。

</details>
