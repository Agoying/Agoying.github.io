# 1.数论
[toc]

## 1.0前言

> 好好看，写的够简单了
## 1.1取模
### 1.1.2同余
- 定义：
$$a \equiv b \pmod{p} \iff p \mid (a-b)$$
意思是 $a-b$能够被 $p$整除
- 读法：$a$同余于 $b$，模 $p$
等价说法：
$$
a \bmod p = b \bmod p
$$
- C++中`%`符号意思是取余，不等于数学中的 $mod$，C++ 需写成 `(a % p + p) % p` 来实现

## 1.2质数、合数与筛法
### 1.2.1互质
#### 定义：如果两个整数的最大公约数为 1，就称这两个数互质。
- 数学描述：$\gcd(a,b) = 1 \Leftrightarrow a,b互质$
结论：两个**不同的**质数一定互质；但反过来不成立（充分不必要）

### 1.2.2质数
大于 $1$ 且只有 $1$ 和自身两个正因数的整数
注：$2$是唯一的偶质数

### 1.2.3合数
大于 $1$ 且不是质数的整数；$1$ 既不是质数也不是合数

### 1.2.4质数判断
\(若n = a \times b，假设 a > \sqrt{n} 且 b > \sqrt{n}，则ab > n矛盾，故至少有一个因数不超过\sqrt{n}\)

#### 判断方法：
\(从2开始枚举d，只要d \times d \le n就检查n \% d是否为0，发现即可判定合数\)

#### 复杂度
单次判断需要 $O(\sqrt{n})$ 次试除。对于较小范围足够；若要判断大量数字时应考虑筛法
#### 关键代码
```c++
bool prime(long long n){
    if (n < 2) return false;
    for (long long i = 2; i * i <= n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}
```

### 1.2.5筛法
#### 1.2.5.6埃氏筛
$$
思想：
1. 把0、1标记为非质数；其余数字暂时都认为是质数
2. 若p尚未被标记，那么p是质数；把p的倍数标记为合数。
$$
代码：
```c++
const int max_ = 1000000;
vector<bool> is_prime(max_ + 1, true); // 开到max_+1，下标可以直接取到1e6

void sieve() {
    is_prime[0] = is_prime[1] = false;
    for(int i = 2;1LL * i * i <= max_;i++) {
        if(is_prime[i]){
            for(long long j = 1LL * i * i;j <= max_;j += i) {
                is_prime[j] = false;
            }
        }
    }
}
```
优化：
>轮式筛，上限30轮
>从$2、3$开始预处理,大于$3$的质数不能被$2$或$3$整除，因此他们除以$6$的余数只能是$1$或$5$，所以可以写成$6k-1$或者$6k+1$，但反过来不成立

```c++
const int max_ = 1000000;
vector<bool> is_prime(max_ + 1, true);

void wheel6() {
    is_prime[0] = is_prime[1] = false;
    is_prime[2] = is_prime[3] = true;
    // 先把2、3倍数全部标记
    for(int i = 4; i <= max_; i += 2) is_prime[i] = false;
    for(int i = 9; i <= max_; i += 3) is_prime[i] = false;

    // 步长交替 +2, +4 对应 6k-1,6k+1
    for(int i = 5, step = 2; 1LL * i * i <= max_; i += step, step = 6 - step) {
        if(is_prime[i]) {
            // 从i*i开始，每次跳2*i（只标记奇数倍数）
            for(long long j = 1LL * i * i; j <= max_; j += i * 2) {
                is_prime[j] = false;
            }
        }
    }
}
```
#### 1.2.5.7欧拉筛
- 核心原则：每个合数只由它的最小质因子负责标记一次。
- 质数表：从小到大枚举 $number$；若他没有被标记，则 $number$是质数，加入 $primes$
- 枚举质因子：遍历已找到的质数 $p$，标记 $number \times p$。当 $p$为最小质因子时 $number$的最小质因子时停止

```c++
#include<bits/stdc++.h>
using namespace std;
const int max_ = 1000000;

vector<bool> is_prime(max_ + 1, true);
vector<int> primes; // 存所有质数

void euler_sieve() {
    is_prime[0] = is_prime[1] = false;
    for(int i = 2; i <= max_; i++) {
        //标记质数
        if(is_prime[i]) {
            primes.push_back(i);
        }
        // 枚举已经找到的质数
        for(int p : primes) {
            if(1LL * i * p > max_) break;
            is_prime[i * p] = false;
            // 关键！p是i最小质因子，直接break
            if(i % p == 0) break; 
        }
    }
}

int main() {
    euler_sieve();
    // 测试：输出质数数量
    cout << primes.size() << endl;
    return 0;
}
```

#### 如何选择？
- 埃氏筛：代码短、思路直观；合数可能被重复标记；复杂度 $O(N \log{2} \log{2}N)$
- 欧拉筛：每个合数恰好标记一次；复杂度 $O(N)$；需要保存质数列表，代码细节更多
- 更多：欧拉筛可以顺带求最小质因子，并进一步计算欧拉函数、莫比乌斯函数等积性函数。

#### 模板
[埃氏筛](./埃氏筛.cpp)
[欧拉筛](./欧拉筛.cpp)

### 1.2.6Miller-Rabin算法（米勒拉宾）
太长了不写了，只要知道用了[费马小定理](#费马小定理)

### 1.2.7快速幂
作用：快速算出 \(a^b \bmod p\)，不用乘 b 次，时间复杂度 \(O(\log b)\)。
原理：把指数拆成二进制，不断平方底数，遇到二进制位为 1 就乘进答案。
> 证明：
>举例子：\(a^{13}\)
\(13_{10}=1101_2 = 8 + 4 + 1 = 2^3 + 2^2 + 2^0\)
> \(a^{13}=a^{8+4+1}=a^{8}\cdot a^{4}\cdot a^{1}\)


## 1.3常用数论定理
### 1.3.1欧拉函数$\varphi$
- 定义：$\varphi{(n)}$表示在 $[1,n]$中与n互质的数的个数
- 找到所有质因数，$\varphi{(n)} = n\cdot(1-\frac{1}{a_{1}}) \cdot (1-\frac{1}{a_{2}}) \cdot ... \cdot (1-\frac{1}{a_{n}})$
其中，对 $n$来说，$n$ 的所有质因数组成的数为数组 $a$ 
- 特别的，若 $n$ 为质数，则 $\varphi{(n)} = n-1$
- 统一写法：\(\varphi(n)=n\cdot \prod_{p\mid n}\left(1-\frac1p\right)\)（连乘遍历的是 n 的**不同质因数**）

```c++
typedef long long ll;
ll phi(ll x) {
    ll res = x;                        // 初始结果等于 x，公式：φ(x)=x·∏(1-1/p)
    for (ll i = 2; i * i <= x; ++i) {  // 枚举到 sqrt(x)，找质因子
        if (x % i == 0) {              // i 是 x 的质因子
            res = res / i * (i - 1);   // 乘上 (1 - 1/i)，先除后乘防溢出
            while (x % i == 0) {       // 把 i 除干净，保证每个质因子只算一次
                x /= i;
            }
        }
    }
    if (x > 1) {                       // 剩下的 x > 1，说明它本身也是质因子
        res = res / x * (x - 1);
    }
    return res;
}
```

例题见 [欧拉函数 Ⅰ 的完整题解](/notes/algo/12-phi-kmp.html)。
> 重要性质：**积性函数**
如果 \(\gcd(a,b)=1\)，即a与b互质，则 \(\boldsymbol{\varphi(ab)=\varphi(a)\cdot\varphi(b)}\)
### 1.3.2欧拉定理
若 $n$为正整数，且 $gcd(a,n) = 1$，则
$$
\boldsymbol{a^{\varphi(n)} \equiv 1 \pmod n}
$$
常见用途：把很大的指数按 $\varphi(n)$ 的周期缩小，或把 $a$ 的高次幂化成 1。

#### 公式思想

\(a^b =
\begin{cases}
(a^2)^{b/2} & b\text{ 偶数}\\
a\cdot (a^2)^{(b-1)/2} & b\text{ 奇数}
\end{cases}\)
随时取模，防止爆 long long。

```c++
typedef long long ll;
ll qpow(ll a, ll b, ll mod){
    ll res = 1;
    a %= mod;
    while(b > 0){
        if(b & 1) res = res * a % mod;
        a = a * a % mod;
        b >>= 1;
    }
    return res;
}
```

### 1.3.3费马小定理

如果 p 是质数，且 \(\boldsymbol{\gcd(a,p)=1}\)（a 不是 p 的倍数），那么：

\(a^{p-1}\equiv 1 \pmod p\)
#### 变形

两边同乘 a：

\(a^p \equiv a \pmod p\)
这个形式不需要 \(\gcd(a,p)=1\)，只要 p 是质数就成立。

#### 常用推论（求逆元）

p 为质数，a 在模 p 下的乘法逆元：

\(a^{-1} \equiv a^{p-2} \pmod p\)
用快速幂计算。


### 1.3.4威尔逊定理
若 $p$ 是质数，则：

\((p-1)! \equiv -1 \pmod p\)

反过来：
如果整数 \(p>1\)，满足 \((p-1)! \equiv -1 \pmod p\)，那么 p 一定是质数。

> 
> 简单记：**p 为质数 \(\iff (p-1)! \equiv -1 \pmod p\)**

#### 威尔逊素数
满足\(\frac{(p-1)!+1}{p^2}\)是整数的质数叫威尔逊素数

### 1.3.5裴蜀定理
**定义：**
对任意整数 $a,b$（不同时为零），都存在整数 $x,y$，使 $ax+by=\gcd(a,b)$
推论：
\(ax+by = c\) 有整数解 \(\iff gcd(a,b) \mid c\)（gcd(a,b) 整除 c）。
> 理解：
> 假设 $gcd(a,b) = t$，
> 不妨设\(a = p\times t,b = q\times t\)
> 则\(p\times t\times x + q\times t\times y = t\times(p\times x + q\times y) \)
> 即\(ax+by = t(p\times x+q\times y)\)

### 1.3.6拓展欧几里得（exgcd）
求整数 \(x,y\)，满足：
\(ax + by = \gcd(a,b)\)
裴蜀定理保证这组整数一定存在。
```c++
typedef long long ll;
ll exgcd(ll a, ll b, ll &x, ll &y)
{
    if (!b)
    {
        x = 1;
        y = 0;
        return a;
    }
    ll d = exgcd(b, a % b, y, x);
    y -= a / b * x;
    return d;
}
```

### 1.3.7中国剩余定理
内容详见[中国剩余定理](./中国剩余定理.md)