# 第二课：排序与二分

## 一、排序

### 选择排序

每次在未排序区间里选出最小值，与区间开头交换。

- 时间复杂度：`O(n²)`
- 空间复杂度：`O(1)`
- 大跨度交换，不稳定

```cpp
void selectionSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (a[j] < a[minIdx]) minIdx = j;
        }
        if (minIdx != i) swap(a[i], a[minIdx]);
    }
}
```

### 冒泡排序

与选择排序同属「交换类」排序，但只交换相邻逆序对：每一轮把当前最大值冒到末尾。

- 时间复杂度：`O(n²)`，加了 `swapped` 标记后最好可到 `O(n)`
- 空间复杂度：`O(1)`
- 只交换相邻元素，稳定

```cpp
void bubbleSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; j++) {
            if (a[j] > a[j + 1]) {
                swap(a[j], a[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}
```

### 插入排序

把当前元素插到前面已排序区间的正确位置。

- 时间复杂度：`O(n²)`，最好 `O(n)`（原数组已有序）
- 空间复杂度：`O(1)`
- 相邻移动，稳定

```cpp
void insertionSort(vector<int>& a) {
    int n = a.size();
    for (int i = 1; i < n; i++) {
        int key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}
```

### 计数排序

统计每个值出现的次数，再按值域从小到大回填。

- 时间复杂度：`O(n + k)`（`k` 为值域）
- 空间复杂度：`O(n + k)`
- 非比较排序；下面这个「直接回填」的写法不保留相等元素的原始先后，**不稳定**

```cpp
void countingSort(vector<int>& a) {
    if (a.empty()) return;

    int minVal = *min_element(a.begin(), a.end());
    int maxVal = *max_element(a.begin(), a.end());
    int range = maxVal - minVal + 1;

    vector<int> cnt(range, 0);
    for (int x : a) cnt[x - minVal]++;

    int idx = 0;
    for (int i = 0; i < range; i++) {
        while (cnt[i] > 0) {
            a[idx++] = i + minVal;
            cnt[i]--;
        }
    }
}
```

### 桶排序

按值域分到若干桶，桶内各自排序后依次合并。

- 时间复杂度：平均 `O(n + k)`，最坏 `O(n²)`（全挤在一个桶里）
- 空间复杂度：`O(n + k)`
- 非比较排序，稳定性取决于桶内用的排序（桶内用插入/归并则可稳定）

```cpp
void bucketSort(vector<int>& a) {
    if (a.empty()) return;

    int n = a.size();
    int minVal = *min_element(a.begin(), a.end());
    int maxVal = *max_element(a.begin(), a.end());

    int bucketCount = (int)sqrt(n) + 1;
    vector<vector<int>> buckets(bucketCount);

    double range = maxVal - minVal + 1;

    for (int x : a) {
        int idx = (int)((x - minVal) / range * bucketCount);
        if (idx >= bucketCount) idx = bucketCount - 1;
        buckets[idx].push_back(x);
    }

    int idx = 0;
    for (auto& bucket : buckets) {
        sort(bucket.begin(), bucket.end());
        for (int x : bucket) a[idx++] = x;
    }
}
```

### 基数排序

按十进制位从低到高「分配—收集」，每一位用前缀和算出落点。

- 时间复杂度：`O(d(n + k))`，`d` 为最大位数
- 空间复杂度：`O(n + k)`
- 非比较排序，稳定

```cpp
void radixSort(vector<int>& a) {
    int n = a.size();
    if (n == 0) return;

    int maxVal = a[0];
    for (int x : a) maxVal = max(maxVal, x);

    vector<int> temp(n);

    for (int i = 1; maxVal / i > 0; i *= 10) {
        int cnt[10] = {0};

        // 1. 统计当前位上各数字出现次数
        for (int x : a) {
            int digit = (x / i) % 10;
            cnt[digit]++;
        }

        // 2. 做前缀和：cnt[j] 表示当前位数字 <= j 的元素个数
        for (int j = 1; j < 10; j++) cnt[j] += cnt[j - 1];

        // 3. 从后往前扫，按前缀和放进临时数组（从后往前才能保持稳定）
        for (int j = n - 1; j >= 0; j--) {
            int digit = (a[j] / i) % 10;
            temp[--cnt[digit]] = a[j];
        }

        a = temp;
    }
}
```

### 快速排序

选基准，把小的扔左边、大的扔右边，再递归两侧。

- 时间复杂度：平均 `O(n log n)`，最坏 `O(n²)`（每次都取到最值做基准）
- 空间复杂度：`O(log n)`（递归栈）
- 大跨度交换，不稳定

```cpp
void quickSort(vector<int>& a, int l, int r) {
    if (l >= r) return;

    int i = l, j = r;
    int pivot = a[l + (r - l) / 2];   // 取中间值当基准，减少极端情况

    while (i <= j) {
        while (a[i] < pivot) i++;
        while (a[j] > pivot) j--;

        if (i <= j) {
            swap(a[i], a[j]);
            i++;
            j--;
        }
    }

    quickSort(a, l, j);
    quickSort(a, i, r);
}

void quickSort(vector<int>& a) {
    if (!a.empty()) quickSort(a, 0, (int)a.size() - 1);
}
```

### 归并排序

二分递归，合并两个有序区间。

- 时间复杂度：`O(n log n)`
- 空间复杂度：`O(n)`
- 合并时相等元素先取左边，稳定

```cpp
void mergeSort(vector<int>& a, int l, int r) {
    if (l >= r) return;

    int mid = l + (r - l) / 2;
    mergeSort(a, l, mid);
    mergeSort(a, mid + 1, r);

    vector<int> temp(r - l + 1);
    int i = l, j = mid + 1, k = 0;

    while (i <= mid && j <= r) {
        if (a[i] <= a[j]) temp[k++] = a[i++];
        else temp[k++] = a[j++];
    }

    while (i <= mid) temp[k++] = a[i++];
    while (j <= r) temp[k++] = a[j++];

    for (int p = 0; p < k; p++) a[l + p] = temp[p];
}

void mergeSort(vector<int>& a) {
    if (!a.empty()) mergeSort(a, 0, (int)a.size() - 1);
}
```

### 斯大林排序（冷笑话排序）

遍历数组，只保留不小于「当前最大值」的元素，其余直接丢掉。

- 时间复杂度：`O(n)`
- 空间复杂度：`O(1)`（原地覆盖）
- 输出非递减，但会丢元素，不是真正的排序

```cpp
void stalinSort(vector<int>& a) {
    if (a.empty()) return;

    vector<int> b;
    int cur = a[0];
    b.push_back(a[0]);

    for (int i = 1; i < (int)a.size(); i++) {
        if (a[i] >= cur) {
            b.push_back(a[i]);
            cur = a[i];
        }
    }

    a = b;
}
```

## 二、二分

### 二分查找

前提：数组有序。注意左右边界与 `mid` 的溢出写法。

```cpp
int mid = left + ((right - left) >> 1);   // 别写 (left + right) / 2，会溢出
```

基础模板（C++ 版）：

```cpp
int binarySearch(const vector<int>& a, int x) {
    int l = 0, r = (int)a.size() - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (a[mid] == x) return mid;
        else if (a[mid] < x) l = mid + 1;
        else r = mid - 1;
    }
    return -1;
}
```

课堂上还写过一个 Python 版本，逻辑完全一样，只是 `//` 表示整除：

```python
def binary_search(a, x):
    l, r = 0, len(a) - 1
    while l <= r:
        mid = l + (r - l) // 2
        if a[mid] == x:
            return mid
        elif a[mid] < x:
            l = mid + 1
        else:
            r = mid - 1
    return -1
```

### 二分答案

如果答案关于「可行性」单调（某个值可行，比它更宽松的也都可行），就可以二分答案：

1. 确定答案范围 `[L, R]`
2. 写 `check(mid)`：给定 `mid` 是否可行
3. 可行就记录并缩小右边界，不可行就抬高左边界

```cpp
int L = 1, R = 1e9, ans = R;
while (L <= R) {
    int mid = L + (R - L) / 2;
    if (check(mid)) { ans = mid; R = mid - 1; }
    else L = mid + 1;
}
```

## 三、课后习题

- B2166：二分查找模板
- P1177：快速排序模板
- P1873：二分答案

<details class="note-changes">
<summary>本篇改动（发布前校对）</summary>

1. 原文「冒泡排序：选择排序的优化」说法不对——两者同属交换类排序，冒泡并没有优化选择排序。已改为「只交换相邻逆序对」的描述，并注明加了 `swapped` 标记后最好可到 `O(n)`。
2. 计数排序原文标「稳定」，但文中这版「计数后直接回填」会丢失相等元素的原始先后，已改为「不稳定」。
3. 桶排序的稳定性改为「取决于桶内排序」，与实现一致。
4. 快速排序补了一句「取中间值当基准，减少极端情况」，说明为什么基准取 `a[l+(r-l)/2]`。
5. 斯大林排序原文写「可以用于优化归并」，没有任何依据，已删去。
6. 二分查找原文只给了 Python 版；补了对应的 C++ 版并保留 Python 版作对照（标明只是整除写法不同）。

</details>
