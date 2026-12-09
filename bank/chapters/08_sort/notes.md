# 第8章 排序 —— 期末机试与笔试核心复习笔记

> 对应《数据结构机试手册》第 8 章及附录 A/C。本章全部 C++ 模板遵循学校 OJ 规范（**C++17，禁用 `<bits/stdc++.h>`**，按需精确包含头文件）。课件排序表习惯使用 `R[1..n]`（`R[0]` 作为监视哨或暂存单元）。

---

## 一、考点清单表

| 考点编号 | 考点名称 | 考频权重 | 常见考查形式 | 对应题库练习 |
| :--- | :--- | :---: | :--- | :--- |
| **K08-01** | 插入/希尔/快排划分与按趟输出 | 4 / 5 | 笔试手推每趟序列；机试手写一趟划分/稳定性/复杂度辨析 | [P0802 二路归并排序与逆序对](problems/P02_merge_inversions/README.md) |
| **K08-02** | 建堆、堆排序与快速选择第 K 大/小 | 5 / 5 | 输出自底向上初始大根堆与堆排序结果；$O(n)$ 快速选择 / 小根堆 Top-K | [P0801 数组中的第 K 大元素](problems/P01_kth_largest/README.md)、[P0803 大根堆建堆与堆排序](problems/P03_heap_sort_sift/README.md) |
| **K08-03** | 二路归并排序与逆序对统计 | 4 / 5 | 稳定 $O(n \log n)$ 排序、递归/非递归合并过程、归并中累加 `mid - i + 1` 统计逆序对 | [P0802 二路归并排序与逆序对](problems/P02_merge_inversions/README.md) |

---

## 二、各排序算法复杂度与稳定性对比表（必背）

> 下表与《数据结构机试手册》8.6.1 及课程课件严格一致，复杂度均省略 $O(\cdot)$。

| 排序方法 | 平均时间 | 最好时间 | 最坏时间 | 辅助空间 | 稳定性 | 关键特征与选型说明 |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **直接插入排序** | $n^2$ | $n$ | $n^2$ | $1$ | **稳定** | 基本有序或 $n$ 小时最快；适合链表 |
| **折半插入排序** | $n^2$ | $n \log n$ | $n^2$ | $1$ | **稳定** | 仅减少比较次数，移动次数仍为 $O(n^2)$ |
| **希尔排序** | $\approx n^{1.3}$ | — | $n^2$ | $1$ | 不稳定 | 与增量序列有关；最后一个增量必须为 $1$ |
| **冒泡排序** | $n^2$ | $n$ | $n^2$ | $1$ | **稳定** | 带 `flag` 优化时正序仅扫一趟 |
| **快速排序** | $n \log n$ | $n \log n$ | $n^2$ | $\log n$（最坏 $n$） | 不稳定 | 平均最快；首元素作基准时有序数据退化为 $n^2$ |
| **简单选择排序** | $n^2$ | $n^2$ | $n^2$ | $1$ | 不稳定 | 移动次数最少；比较次数固定 $\frac{n(n-1)}{2}$ 与初始顺序无关 |
| **树形选择排序** | $n \log n$ | $n \log n$ | $n \log n$ | $n$ | **稳定** | 堆排序的前身 |
| **堆排序** | $n \log n$ | $n \log n$ | $n \log n$ | $1$ | 不稳定 | 最坏仍为 $O(n \log n)$ 且原地 $O(1)$；建堆 $O(n)$ |
| **二路归并排序** | $n \log n$ | $n \log n$ | $n \log n$ | $n$ | **稳定** | 稳定且最坏 $O(n \log n)$；适合链表与求逆序对 |
| **基数排序 (LSD)** | $d(n+r)$ | $d(n+r)$ | $d(n+r)$ | $n+r$ | **稳定** | 非比较排序；$d$ 为位数，$r$ 为基数，分配挂桶尾 |
| **计数排序** | $n+K$ | $n+K$ | $n+K$ | $n+K$ | **稳定** | 非比较排序；$K$ 为值域大小，从后往前放保稳定 |

### 高频笔试结论速记
- **不稳定排序口诀**：「**快些选一堆**」—— **快**速排序、**希**尔排序、简单**选**择排序、**堆**排序（均存在跨元素跳跃交换/移动）。
- **最坏时间仍为 $O(n \log n)$**：堆排序、二路归并排序。
- **与初始排列顺序无关**：简单选择排序（比较次数）、堆排序、归并排序、基数排序。
- **每趟都能确定至少一个元素最终位置**：冒泡、简单选择、堆排序（堆顶归位）、快速排序（枢轴归位）。直接插入与归并排序不一定。
- **机试实战**：无过程输出要求时直接用 `<algorithm>` 的 `std::sort`（不稳定）或 `std::stable_sort`（稳定）。

---

## 三、必背代码模板（原汁原味，禁用 `<bits/stdc++.h>`）

### 3.1 直接插入排序（课件写法：`R[0]` 作监视哨，8.1.1）

```cpp
#include <iostream>
using namespace std;

// 对 R[1..n] 递增排序，R[0] 留作监视哨兼暂存单元
void InsertSort(int R[], int n) {
    for (int i = 2; i <= n; i++) {
        if (R[i] < R[i - 1]) {            // 严格小于才插入，保证稳定性
            R[0] = R[i];                  // R[0] 是监视哨
            int j = i - 1;
            do {
                R[j + 1] = R[j];
                j--;
            } while (R[0] < R[j]);        // 到 j = 0 时 R[0] < R[0] 为假，自动终止
            R[j + 1] = R[0];
        }
    }
}
```

### 3.2 希尔排序（课件写法：按增量分组插入，8.1.3）

```cpp
#include <iostream>
using namespace std;

// 增量为 h 的一趟希尔插入（R[1..n]）
void ShellInsert(int R[], int n, int h) {
    for (int i = 1; i <= h; i++) {              // 第 i 组：R[i], R[i+h], ...
        for (int j = i + h; j <= n; j += h) {   // 每组从第 2 个元素开始插入
            if (R[j] >= R[j - h]) continue;
            R[0] = R[j];                        // 仅作暂存，挡不住跨组越界！
            int k = j - h;
            do {
                R[k + h] = R[k];
                k -= h;
            } while (k > 0 && R[0] < R[k]);     // 必须先判 k > 0
            R[k + h] = R[0];
        }
    }
}

// d[0..t-1] 为递减增量序列，最后一个增量必须为 1
void ShellSort(int R[], int n, const int d[], int t) {
    for (int i = 0; i < t; i++) {
        ShellInsert(R, n, d[i]);
    }
}
```

### 3.3 快速排序（课件挖坑填数法，8.2.2 / 8.2.3）

```cpp
#include <iostream>
using namespace std;

// 对 R[p..q] 做一趟划分，返回基准最终下标
int Partition(int R[], int p, int q) {
    int i = p, j = q;
    R[0] = R[i];                              // R[0] 暂存基准，R[i] 形成第一个坑
    while (i < j) {
        while (R[j] >= R[0] && i < j) j--;    // 先从右往左找比基准小的
        if (i < j) { R[i] = R[j]; i++; }
        while (R[i] <= R[0] && i < j) i++;    // 再从左往右找比基准大的
        if (i < j) { R[j] = R[i]; j--; }
    }
    R[i] = R[0];                              // i == j，基准填入最后的坑
    return i;
}

void QuickSort(int R[], int s, int t) {
    if (s >= t) return;                       // 出口是 s >= t，不能写成 s == t
    int i = Partition(R, s, t);
    QuickSort(R, s, i - 1);
    QuickSort(R, i + 1, t);
}
```

> **防退化提示**：机试面对有序或构造数据，调用 `Partition(R, s, t)` 前随机挑一个下标 `pos` 与 `R[s]` 交换（或采用三数取中），再用三路划分处理全相等数据，避免退化到 $O(n^2)$。

### 3.4 建大根堆、筛选 `Sift` 与堆排序（课件写法，8.3.3 / 8.3.4）

```cpp
#include <iostream>
#include <utility>
using namespace std;

// 向下筛选 R[p]，使 R[p..q] 成为大根堆（前提：左右子树均已是大根堆）
void Sift(int R[], int p, int q) {
    int i = p, j = 2 * i;
    R[0] = R[p];                              // 暂存原根结点
    while (j <= q) {                          // j <= q 表示存在左孩子
        if (j < q && R[j] < R[j + 1]) j++;    // j < q 表示存在右孩子，取较大孩子
        if (R[0] >= R[j]) break;              // 根不小于较大孩子，已是堆（课件用 >，纯整数结果一致）
        R[i] = R[j];                          // 大孩子上移
        i = j;
        j = 2 * i;
    }
    R[i] = R[0];                              // 原根放到最终落点
}

// 建初始大根堆 + n-1 趟堆排序（升序）
void HeapSort(int R[], int n) {
    for (int i = n / 2; i >= 1; i--) {        // 自底向上从最后一个非叶结点 n/2 筛选
        Sift(R, i, n);
    }
    for (int i = n; i >= 2; i--) {            // n - 1 趟，有序区在尾部 R[i..n] 生长
        swap(R[1], R[i]);                     // 堆顶最大值换到堆尾
        Sift(R, 1, i - 1);                    // 仅对前 i - 1 个元素重新筛选
    }
}
```

### 3.5 二路归并排序与逆序对统计（8.4.2 / 8.4.3）

```cpp
#include <iostream>
#include <vector>
using namespace std;

// 对 R[l..r] 升序归并排序，并返回区间内逆序对总数（需传外部辅助数组 tmp）
long long MergeCount(vector<int>& R, vector<int>& tmp, int l, int r) {
    if (l >= r) return 0;
    int mid = l + (r - l) / 2;
    long long cnt = MergeCount(R, tmp, l, mid) + MergeCount(R, tmp, mid + 1, r);
    int i = l, j = mid + 1, k = l;
    while (i <= mid && j <= r) {
        if (R[i] <= R[j]) {                   // 相等不算逆序，先取左半边以保持稳定
            tmp[k++] = R[i++];
        } else {
            cnt += (mid - i + 1);             // R[i..mid] 均严格大于 R[j]
            tmp[k++] = R[j++];
        }
    }
    while (i <= mid) tmp[k++] = R[i++];
    while (j <= r) tmp[k++] = R[j++];
    for (int p = l; p <= r; p++) R[p] = tmp[p];
    return cnt;
}
```

### 3.6 快速选择 QuickSelect（平均 $O(n)$ 求第 $k$ 小 / 第 $K$ 大，8.7.1）

```cpp
#include <algorithm>
#include <cstdlib>
#include <vector>
using namespace std;

// 三路随机快速选择：返回 a[l..r] 中升序第 k 小（0-indexed，即排序后的 a[k]）
// 求第 K 大（1 <= K <= n）时，令 target = n - K
int QuickSelect(vector<int>& a, int target) {
    int l = 0, r = static_cast<int>(a.size()) - 1;
    unsigned int seed = 20260601u;
    while (l < r) {
        seed = seed * 1664525u + 1013904223u;
        int pivot = a[l + static_cast<int>(seed % static_cast<unsigned int>(r - l + 1))];
        int lt = l, i = l, gt = r;            // [l, lt-1] < pivot, [lt, gt] == pivot, [gt+1, r] > pivot
        while (i <= gt) {
            if (a[i] < pivot) swap(a[lt++], a[i++]);
            else if (a[i] > pivot) swap(a[i], a[gt--]);
            else i++;
        }
        if (target < lt) r = lt - 1;
        else if (target > gt) l = gt + 1;
        else return pivot;                    // 落在相等区，直接返回
    }
    return a[l];
}
```

---

## 四、高频易错点清单（交题前逐条自检）

1. **快排划分方向与边界**：基准取在左端 `R[p]` 时必须**先动右指针 `j` 再动左指针 `i`**；两个内层 `while` 都必须带 `i < j`；赋值填坑后别漏 `i++`、`j--`；递归出口必须写 `s >= t`。
2. **快排/快速选择退化**：遇到已排序或全相等数据时，首元素作基准会退化为 $O(n^2)$ 甚至递归爆栈；实战用**随机基准 + 三路划分**（或迭代写法的快速选择）。
3. **希尔排序越界**：组内插入跨步长为 $h$，`R[0]` 挡不住 `k <= 0`，循环条件必须先写 `k > 0 && R[0] < R[k]`；增量序列末尾必须为 `1`。
4. **建堆与堆排序范围**：建堆必须从 $n/2$ **往前**筛到 $1$（从 $1$ 往后是错的）；堆排序交换 `R[1]` 与 `R[i]` 后，重新筛选范围是 `1..i-1`，绝不是 `1..n`；求**最大的 $k$ 个数**应维护大小为 $k$ 的**小根堆**。
5. **归并排序溢出与栈空间**：逆序对最多 $\frac{n(n-1)}{2}$，$n = 2 \times 10^5$ 时约 $2 \times 10^{10}$，必须用 `long long`；归并相等时写 `R[i] <= R[j]`（先取左半边才稳定且不误计逆序）；辅助数组 `tmp` 必须在递归外只开一次，禁止在递归函数内开局部大数组。
6. **下标换算**：第 $K$ 大（$1 \le K \le n$）对应 0-indexed 升序数组的 `a[n - K]`，对应 1-indexed 升序数组的 `R[n - K + 1]`。
7. **STL 排序细节**：`std::sort` 比较器必须是**严格弱序**（`<`），相等必须返回 `false`；题目要求相等元素保持输入顺序时用 `std::stable_sort`。
