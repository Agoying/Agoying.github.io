# 2. 离散数学

## 2.0 前言

> 啥用没有，看看完了（甚至打不出名词）

离散数学是计算机科学的基础，一般四块主干：**逻辑、集合论、图论、代数系统**，一般看前三个（本章只讲集合）。

先把后面要用的符号摆出来：

- 合取：\(\land\)、\(\cap\)、and、逻辑与
- 析取：\(\lor\)、\(\cup\)、or、逻辑或
- 简单合取式：几个命题用合取连接
- 简单析取式：几个命题用析取连接
- 合取范式：几个简单析取式用合取连接
- 析取范式：几个简单合取式用析取连接
- 自反性、对称性、反对称性、传递性

## 2.1 集合

### 2.1.1 定义

集合：由确定的、互不相同的对象汇集在一起构成的整体。

- 元素：集合里的对象；\(x\in A\) 表示 x 属于集合 A，\(x\notin A\) 表示不属于。
- 空集 \(\emptyset\)：不含任何元素的集合，是所有集合的子集。
- 全集 \(U\)：当前讨论范围内全部元素构成的集合，补集依赖全集。

### 2.1.2 子集

- 子集：若 A 中任意元素都在 B 里，则 \(A\subseteq B\)；
- 真子集：\(A\subseteq B\) 并且 \(A\neq B\)，记作 \(A\subset B\)；
- 性质：\(\emptyset\subseteq A\)，\(A\subseteq A\)。

### 2.1.3 运算

设全集 \(U\)，集合 \(A,B\)：

1. **交集 \(A\cap B\)**：同时属于 A、B 的元素
   \(A\cap B=\{x\mid x\in A \land x\in B\}\)
2. **并集 \(A\cup B\)**：属于 A 或者属于 B 的元素
   \(A\cup B=\{x\mid x\in A \lor x\in B\}\)
3. **补集 \(C_A\)（也写作 \(\overline A\)）**：全集中不属于 A 的元素
   \(C_A=\{x\in U\mid x\notin A\}\)
4. **差集 \(A-B\)**：属于 A 但不属于 B
   \(A-B=A\cap C_B\)
5. **对称差 \(A\oplus B\)**：只在其中一个集合里的元素
   \(A\oplus B=(A-B)\cup(B-A)\)

### 2.1.4 德摩根律

逻辑形式：

$$\neg(A\land B) \iff \neg A \lor \neg B$$

> 非（A 且 B）＝ 非 A 或 非 B

$$\neg(A\lor B) \iff \neg A \land \neg B$$

> 非（A 或 B）＝ 非 A 且 非 B

写代码的时候，直接当成 `!` 与 `&&`、`||` 的互相转换看就行。

集合形式：

$$
\begin{aligned}
C_{A\cap B} &= C_A \cup C_B \\
C_{A\cup B} &= C_A \cap C_B
\end{aligned}
$$

> 含义（任意集合 A、B）：
> A 与 B 交集的补集 = A、B 各自补集的并；
> A 与 B 并集的补集 = A、B 各自补集的交。

补充几条常用集合恒等式（真用到了自己推一下就行）：

- 交换律：\(A\cap B=B\cap A,\ A\cup B=B\cup A\)
- 结合律：\((A\cap B)\cap C=A\cap(B\cap C),\ (A\cup B)\cup C=A\cup(B\cup C)\)
- 分配律：\(A\cap(B\cup C)=(A\cap B)\cup(A\cap C),\ A\cup(B\cap C)=(A\cup B)\cap(A\cup C)\)
- 双重补：\(C_{C_A}=A\)

<details class="note-changes">
<summary>本篇改动（发布前校对）</summary>

1. 原文顶部的 `[toc]` 是编辑器语法，本站目录由构建脚本按标题自动生成，删掉这一行。
2. `tips:C++ 当成与或非看` 改成一句完整的话（「直接当成 `!` 与 `&&`、`||` 的互相转换看就行」），并放在德摩根律逻辑形式下面，位置更贴合。
3. 德摩根律那两段 `\(\begin{aligned}…\end{aligned}\)` 原来紧跟在一段引用块后面、`\)>` 粘在一起，改成独立的 `$$…$$` 公式块，引用块单独成段。
4. 多行公式、多行列表（子集、运算五条）补了缩进和空行，渲染出来不再挤成一段。

</details>
