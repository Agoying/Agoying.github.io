# 第五课：STL 容器与链表

## 一、二维网格的三种方法

### 1. 小数据：模拟

数据规模很小时，可以手推每一步状态，按步模拟移动、访问、回溯。

结论：小数据可模拟，大数据用搜索。

### 2. BFS

方向数组（上、左、下、右）：

```cpp
int dx[4] = {-1, 0, 1, 0};
int dy[4] = {0, -1, 0, 1};
```

`deque` 与 `queue`：

```cpp
deque<int> dq;   // 双端队列，首尾都能进出
queue<int> q;    // 普通队列，先进先出
```

两者复杂度没有本质区别，做题可以优先 `deque`，但 `queue` 也必须会。

BFS 模板（网格从 1 开始编号，`grid[x][y] == 1` 表示障碍）：

```cpp
#include <bits/stdc++.h>
using namespace std;

const int N = 105;

int n, m;
int grid[N][N];
bool visited[N][N];

int dx[4] = {-1, 0, 1, 0};
int dy[4] = {0, -1, 0, 1};

bool bfs(int sx, int sy, int tx, int ty) {
    memset(visited, 0, sizeof(visited));

    queue<pair<int, int>> q;
    q.push({sx, sy});
    visited[sx][sy] = true;      // 入队时就标记

    while (!q.empty()) {
        pair<int, int> cur = q.front();
        q.pop();

        int x = cur.first;
        int y = cur.second;

        if (x == tx && y == ty) return true;

        for (int i = 0; i < 4; i++) {
            int nx = x + dx[i];
            int ny = y + dy[i];

            if (nx < 1 || nx > n || ny < 1 || ny > m) continue;
            if (grid[nx][ny] == 1 || visited[nx][ny]) continue;

            visited[nx][ny] = true;
            q.push({nx, ny});
        }
    }

    return false;
}
```

主函数：判断 `(1,1) → (r1,c1)` 与 `(r1,c1) → (r2,c2)` 是否都可达。

```cpp
int main() {
    cin >> n >> m;

    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            cin >> grid[i][j];

    int r1, c1, r2, c2;
    cin >> r1 >> c1 >> r2 >> c2;

    if (bfs(1, 1, r1, c1) && bfs(r1, c1, r2, c2)) cout << "Yes" << endl;
    else cout << "No" << endl;

    return 0;
}
```

BFS 特点：无权网格可求最短步数；每个点最多入队一次；复杂度 `O(n × m)`；不一定扫完整张图。

### 3. DFS

```cpp
bool dfs(int x, int y, int tx, int ty) {
    if (x == tx && y == ty) return true;

    visited[x][y] = true;

    for (int i = 0; i < 4; i++) {
        int nx = x + dx[i];
        int ny = y + dy[i];

        if (nx < 1 || nx > n || ny < 1 || ny > m) continue;
        if (grid[nx][ny] == 1 || visited[nx][ny]) continue;

        if (dfs(nx, ny, tx, ty)) return true;
    }

    return false;
}
```

DFS 注意：必须用 `visited`，否则可能死循环；递归深度可能较大；适合连通性与路径存在性判断。

### 4. 三者比较

| 方法 | 特点 | 适用 |
|---|---|---|
| 模拟 | 逐步枚举状态 | 小数据 |
| BFS | 层序扩展，可求无权最短路 | 网格最短步数、可达性 |
| DFS | 递归深入，写法简洁 | 连通性、路径存在性 |

补充：DFS 不一定扫完整张图，搜索点数可能小于 `n × m`；BFS 也不一定扫到底。一般网格题两者都通用，但求最短路优先 BFS。

## 二、`array`

```cpp
#include <array>

array<int, 5> arr = {1, 2, 3, 4, 5};
array<int, 5> zero{};              // 全 0
array<int, 5> part = {1, 2, 3};    // 等价于 {1, 2, 3, 0, 0}
```

```cpp
arr[i];        // 不检查下标，越界是未定义行为
arr.at(7);     // 检查下标，越界抛异常

arr.front();       // 第一个元素
arr.back();        // 最后一个元素
arr.fill(6);       // 全部赋值为 6
swap(arr1, arr2);  // 交换两个 array（长度必须相同）
```

要点：`array` 长度固定；`arr[i]` 不检查越界，`arr.at(i)` 才检查。

## 三、`vector`

```cpp
#include <vector>

vector<int> v = {1, 2, 3};

v.push_back(4);              // 尾部压入
v.pop_back();                // 尾部弹出
v.insert(v.begin() + 1, 6);  // 指定位置插入
v.erase(v.begin());          // 删除指定位置
v.erase(v.begin(), v.end()); // 删除区间
v.clear();                   // 清空

sort(v.begin(), v.end());    // 升序
reverse(v.begin(), v.end()); // 反转
```

`sort`、`reverse` 需要 `#include <algorithm>`（或万能头）。`vector` 长度动态可变。

## 四、链表

### 特点

链表在内存中不要求连续存储。

- 优点：增删某个节点较快
- 缺点：不能随机访问，遍历要从头开始

结构：

```text
单链表：  [值|next] -> [值|next] -> [值|next] -> nullptr

双向链表：nullptr <- [prev|值|next] <-> [prev|值|next] -> nullptr
```

循环链表：尾节点的 `next` 指回头节点，也可用取模模拟。

### 指针基础

```cpp
int a = 1;
int* p = &a;          // p 存的是 a 的地址

cout << p << endl;    // 输出地址
cout << *p << endl;   // 解引用，输出 1
```

- `&` 取地址，`*` 解引用
- 对象访问成员用 `.`，指针访问成员用 `->`

### 节点定义

```cpp
struct ListNode {
    int value;
    ListNode* next;
    // ListNode* prev;   // 双向链表才需要
};

struct ListNodeV2 {
    int value;
    ListNodeV2* next;

    ListNodeV2(int v) : value(v), next(nullptr) {}
};
```

### 建表并遍历

```cpp
ListNode* a = new ListNode{1, nullptr};
ListNode* b = new ListNode{2, nullptr};
ListNode* c = new ListNode{3, nullptr};

a->next = b;
b->next = c;
c->next = nullptr;      // 循环链表写成 c->next = a;

for (ListNode* p = a; p != nullptr; p = p->next) {
    cout << p->value << "\n";
}
```

### 头插法 / 尾插法

```cpp
ListNode* pushFront(ListNode* head, int x) {
    ListNode* node = new ListNode{x, head};
    return node;                 // 新节点成为新的头
}

ListNode* pushBack(ListNode* head, int x) {
    ListNode* node = new ListNode{x, nullptr};

    if (head == nullptr) return node;

    ListNode* p = head;
    while (p->next != nullptr) p = p->next;

    p->next = node;
    return head;
}
```

### 类封装

```cpp
class List {
private:
    ListNode* head;
    int size;

public:
    List() : head(nullptr), size(0) {}

    void push_front(int v) {
        ListNode* node = new ListNode{v, head};
        head = node;
        size++;
    }

    void insert(int pos, int v) {
        if (pos < 0 || pos > size) return;

        if (pos == 0) {
            push_front(v);
            return;
        }

        ListNode* pre = head;
        for (int i = 0; i < pos - 1 && pre != nullptr; i++) pre = pre->next;
        if (pre == nullptr) return;

        ListNode* node = new ListNode{v, pre->next};
        pre->next = node;
        size++;
    }

    ~List() {
        while (head != nullptr) {
            ListNode* temp = head;
            head = head->next;
            delete temp;
        }
    }
};
```

插入要点：单链表插入改两处（前一个节点的 `next`、新节点的 `next`）；双向链表插入改四处。

## 五、`stack` 与括号匹配

```cpp
#include <stack>

stack<int> s;
s.push(1);    // 压入
s.pop();      // 弹出，不返回被弹出的值
s.top();      // 查看栈顶
s.size();     // 元素个数
s.empty();    // 是否为空
```

栈是后进先出（LIFO）。「读取并弹出」要写两步：

```cpp
int x = s.top();
s.pop();
```

括号匹配思路：遇到左括号入栈；遇到右括号看栈顶是否配对；最后栈必须为空。

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    string str;
    cin >> str;

    stack<char> st;
    bool ok = true;

    for (char c : str) {
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);
        } else if (c == ')' || c == ']' || c == '}') {
            if (st.empty()) { ok = false; break; }

            char top = st.top();
            st.pop();

            if ((c == ')' && top != '(') ||
                (c == ']' && top != '[') ||
                (c == '}' && top != '{')) {
                ok = false;
                break;
            }
        }
    }

    if (!st.empty()) ok = false;

    cout << (ok ? "Yes" : "No") << endl;
    return 0;
}
```

注意：

- 字符常量用单引号 `'('`，字符串用双引号 `"Yes"`
- 判断括号是否配对时，`&&` 优先级高于 `||`，该加括号就加括号

## 六、通用易错点

1. 数组初始化用 `memset`
2. 访问前先标记：`visited[x][y] = true;`
3. 越界判断写完整：`if (nx < 1 || nx > n || ny < 1 || ny > m) continue;`
4. 变量定义与语句结束别忘了分号
5. 字符比较用单引号，字符串用双引号
6. 避免同名变量，例如 `string s` 和 `stack<char> s`
7. 空指针写 `nullptr`
8. 指针访问成员用 `->`，对象访问成员用 `.`
9. `array` 的 `arr[i]` 不检查越界，`arr.at(i)` 才检查
10. BFS / DFS 里 `visited` 要在入队或递归前标记
11. 多次调用 BFS 时，每次搜索前重新初始化 `visited`
12. DFS 递归要注意深度，必须用 `visited` 防死循环
13. 求无权最短路优先 BFS，判断连通性可用 DFS

<details class="note-changes">
<summary>本篇改动（发布前校对）</summary>

1. BFS 模板的变量声明补上了 `n`、`m`、`visited`（原文示例直接使用，缺定义）。
2. 主函数里 `bfs(1,1,r1,c1)` 与题意对齐：原文 `bfs(...) && bfs(r1,c1,r2,c2)` 没写输出，已补 `cout << "Yes" / "No"`。
3. `array` 示例原文连续两次定义同名 `arr`，属于同一作用域重复定义；改为 `zero` / `part` 两个名字演示不同初始化。
4. 链表节点用 `new ListNode{1, nullptr}` 聚合初始化，替换原文 `new listnode` 后再逐个赋值（并统一命名 `ListNode`）。
5. 括号匹配程序原文 `c == "("`、`s.push`、`stack<char> s` 与 `string s` 重名，均已修正为字符常量与 `st.push(c)`。
6. 易错点第 9、10、11 条合并了原文重复表述，内容不变。

</details>
