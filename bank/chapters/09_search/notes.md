# 第9章 查找 —— 期末机试与笔试核心复习笔记

> 对应《数据结构机试手册》第 9 章及附录 A/C。本章全部 C++ 模板遵循学校 OJ 规范（**C++17，禁用 `<bits/stdc++.h>`**，按需精确包含头文件）。查找性能的核心衡量指标为平均查找长度 $\mathrm{ASL} = \sum p_i c_i$。

---

## 一、考点清单表

| 考点编号 | 考点名称 | 考频权重 | 常见考查形式 | 对应题库练习 |
| :--- | :--- | :---: | :--- | :--- |
| **K09-01** | 折半查找、左右边界与二分答案 | 5 / 5 | 折半查找与判定树成功/失败 ASL；有序数组找第一个 $\ge x$ / 最后一个 $\le x$ / 出现次数；最大值最小化二分答案 | [P0901 有序数组二分查找左右边界与出现次数](problems/P01_binary_search_bounds/README.md) |
| **K09-02** | 散列表线性探测/链地址与成功/失败 ASL | 5 / 5 | 除留余数法 + 线性探测/二次探测/链地址法建表；成功与失败 ASL（特别注意失败分母为 $p$）；懒删除 `DELETED` | [P0902 除留余数法线性探测散列表与 ASL](problems/P02_hash_linear_asl/README.md) |

---

## 二、主要查找方法复杂度与 ASL 对比表（必背）

| 查找方法 | 前提 / 存储结构 | 查找时间 | 等概率 $\mathrm{ASL}_{\text{成功}}$ | 等概率 $\mathrm{ASL}_{\text{失败}}$ | 备注与高频考点 |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **顺序查找** | 无序顺序表 / 链表 | $O(n)$ | $\frac{n+1}{2}$ | $n+1$（有监视哨） | 适用任意线性表 |
| **折半查找** | 有序**顺序表**（需随机访问） | $O(\log n)$ | $\frac{n+1}{n}\log_2(n+1) - 1 \approx \log_2(n+1)-1$ | 判定树 $n+1$ 个失败结点双亲层数之和 $/ (n+1)$ | 失败分母为 **$n+1$** |
| **分块查找** | 块间有序、块内无序 + 索引表 | $O(\sqrt{n})$ | 索引顺序：$\frac{b+1}{2} + \frac{s+1}{2}$；索引折半：$\log_2(b+1)-1 + \frac{s+1}{2}$ | — | $b$ 块每块 $s$ 个，$s = \sqrt{n}$ 最优 |
| **BST / AVL** | 二叉排序树 / 平衡二叉树 | BST 平均 $O(\log n)$ 最坏 $O(n)$；AVL 恒 $O(\log n)$ | 各结点层数之和 $/ n$ | $n+1$ 个空指针双亲层数之和 $/ (n+1)$ | 中序遍历递增；AVL 需 LL/RR/LR/RL 旋转 |
| **散列表（线性探测）** | 开放定址 $H(k) = k \bmod p$，表长 $m$ | 平均 $O(1)$，最坏 $O(m)$ | 表中各关键字探测次数之和 $/ n$ | 地址 $0 \dots p-1$ 探测到首个空槽比较次数之和 $/ \mathbf{p}$ | 易产生**聚集（堆积）**；删除需用 `DELETED` |
| **散列表（链地址法）** | 数组 `head[0..p-1]` + 单链表 | 平均 $O(1+\alpha)$ | 每条链第 $k$ 个结点比较 $k$ 次，总和 $/ n$ | 各条链长之和 $/ \mathbf{p} = n / p$（不含空指针比较） | 无堆积；装填因子 $\alpha = n/p$ 可 $> 1$；可直接删结点 |

> **说明**：散列表线性探测中，失败查找与空单元的那一次比较在教材与课件例题中**计入比较次数**；链地址法中，走到空指针通常不计入比较次数（具体题面若有特殊约定以题面为准）。

---

## 三、必背代码模板（原汁原味，禁用 `<bits/stdc++.h>`）

### 3.1 折半查找（课件非递归与递归写法，9.1.2）

```cpp
#include <vector>
using namespace std;

// 1-indexed 升序数组 R[1..n]，找到返回下标，找不到返回 0
int BiSearch(const vector<int>& R, int n, int K) {
    int low = 1, high = n;
    while (low <= high) {                        // 闭区间 [low, high] 非空
        int mid = low + (high - low) / 2;        // 防 (low + high) 溢出
        if (K == R[mid]) return mid;
        else if (K < R[mid]) high = mid - 1;
        else low = mid + 1;
    }
    return 0;
}

int BiSearchRec(const vector<int>& R, int K, int low, int high) {
    if (low > high) return 0;
    int mid = low + (high - low) / 2;
    if (K == R[mid]) return mid;
    if (K < R[mid]) return BiSearchRec(R, K, low, mid - 1);
    return BiSearchRec(R, K, mid + 1, high);
}
```

### 3.2 二分的左右边界（手写版 `lower_bound` / `upper_bound`，9.2.1）

```cpp
#include <vector>
using namespace std;

// 第一个 >= x 的下标（0-indexed），不存在返回 n（等价于 lower_bound）
int firstGE(const vector<int>& a, int x) {
    int l = 0, r = static_cast<int>(a.size());   // 答案在 [l, r]，r = n 表示不存在
    while (l < r) {
        int mid = l + (r - l) / 2;               // 往左收：r = mid，mid 向下取整
        if (a[mid] >= x) r = mid;
        else l = mid + 1;
    }
    return l;
}

// 第一个 > x 的下标（0-indexed），不存在返回 n（等价于 upper_bound）
int firstGT(const vector<int>& a, int x) {
    int l = 0, r = static_cast<int>(a.size());
    while (l < r) {
        int mid = l + (r - l) / 2;
        if (a[mid] > x) r = mid;
        else l = mid + 1;
    }
    return l;
}

// 最后一个 <= x 的下标（0-indexed），不存在返回 -1
int lastLE(const vector<int>& a, int x) {
    int l = -1, r = static_cast<int>(a.size()) - 1;
    while (l < r) {
        int mid = l + (r - l + 1) / 2;           // 往右收：l = mid，mid 必须向上取整！
        if (a[mid] <= x) l = mid;
        else r = mid - 1;
    }
    return l;
}

// 由上述边界直接推出：首次出现、末次出现、出现次数
int firstEq(const vector<int>& a, int x) {
    int i = firstGE(a, x);
    return (i < static_cast<int>(a.size()) && a[i] == x) ? i : -1;
}

int lastEq(const vector<int>& a, int x) {
    int j = lastLE(a, x);
    return (j >= 0 && a[j] == x) ? j : -1;
}

int countEq(const vector<int>& a, int x) {
    return firstGT(a, x) - firstGE(a, x);
}
```

### 3.3 二分答案模板（最小化最大值，9.2.2）

```cpp
#include <vector>
using namespace std;

// 判定：每段和不超过 lim 时，能否将 a 分成不超过 m 段
bool check(const vector<int>& a, int m, long long lim) {
    int seg = 1;
    long long cur = 0;
    for (int x : a) {
        if (x > lim) return false;
        if (cur + x > lim) { seg++; cur = 0; }
        cur += x;
    }
    return seg <= m;
}

long long minMaxSum(const vector<int>& a, int m) {
    long long l = 0, r = 0;
    for (int x : a) r += x;
    while (l < r) {
        long long mid = l + (r - l) / 2;
        if (check(a, m, mid)) r = mid;
        else l = mid + 1;
    }
    return l;
}
```

### 3.4 除留余数法 + 线性探测散列表与 ASL 计算（课件例题，9.4.2）

```cpp
#include <iomanip>
#include <iostream>
#include <vector>
using namespace std;

const int EMPTY = -1;
const int DELETED = -2;

struct HashTable {
    vector<int> slot;    // slot[0..m-1]
    int m;               // 表长
    int p;               // 除留余数法除数（p <= m）
};

void init(HashTable& T, int m, int p) {
    T.m = m;
    T.p = p;
    T.slot.assign(m, EMPTY);
}

int H(const HashTable& T, int key) {
    return key % T.p;
}

// 线性探测插入：d_i = (H(key) + i) % m，最多探测 m 次防表满死循环
int insertLinear(HashTable& T, int key) {
    int d = H(T, key);
    for (int i = 0; i < T.m; i++) {
        int a = (d + i) % T.m;
        if (T.slot[a] == key) return a;
        if (T.slot[a] == EMPTY) {
            T.slot[a] = key;
            return a;
        }
    }
    return -1;
}

// 线性探测查找：返回下标（失败返回 -1），cmp 统计比较次数（含空单元）
int searchLinear(const HashTable& T, int key, int& cmp) {
    int d = H(T, key);
    cmp = 0;
    for (int i = 0; i < T.m; i++) {
        int a = (d + i) % T.m;
        cmp++;
        if (T.slot[a] == key) return a;
        if (T.slot[a] == EMPTY) return -1;
    }
    return -1;
}

// 计算并输出成功/失败 ASL（保留 2 位小数）
void printASL(const HashTable& T) {
    long long succSum = 0, failSum = 0;
    int cnt = 0;
    for (int a = 0; a < T.m; a++) {
        if (T.slot[a] >= 0) {
            int c = 0;
            searchLinear(T, T.slot[a], c);
            succSum += c;
            cnt++;
        }
    }
    // 失败 ASL：散列地址只能是 0..p-1，逐一探测至首个 EMPTY（表满时最多探测 m 次），除以 p！
    for (int d = 0; d < T.p; d++) {
        int c = 0;
        for (int i = 0; i < T.m; i++) {
            c++;
            if (T.slot[(d + i) % T.m] == EMPTY) break;
        }
        failSum += c;
    }
    double aslSucc = (cnt > 0) ? (1.0 * succSum / cnt) : 0.0;
    double aslFail = 1.0 * failSum / T.p;
    cout << fixed << setprecision(2) << aslSucc << ' ' << aslFail << '\n';
}
```

### 3.5 开放定址表懒删除与链地址法散列表（9.4.5 / 9.4.6）

```cpp
#include <iostream>
#include <vector>
using namespace std;

// 链地址法（尾插建表，删除直接释放结点，不产生堆积）
struct Node {
    int key;
    Node* next;
};

struct ChainHash {
    vector<Node*> head;   // head[0..p-1]
    int p;
};

void initChain(ChainHash& T, int p) {
    T.p = p;
    T.head.assign(p, nullptr);
}

bool insertChain(ChainHash& T, int key) {
    Node** pp = &T.head[key % T.p];
    while (*pp) {
        if ((*pp)->key == key) return false;
        pp = &(*pp)->next;
    }
    *pp = new Node{key, nullptr};
    return true;
}

Node* searchChain(const ChainHash& T, int key, int& cmp) {
    cmp = 0;
    for (Node* q = T.head[key % T.p]; q; q = q->next) {
        cmp++;
        if (q->key == key) return q;
    }
    return nullptr;
}

bool removeChain(ChainHash& T, int key) {
    Node** pp = &T.head[key % T.p];
    while (*pp && (*pp)->key != key) pp = &(*pp)->next;
    if (*pp == nullptr) return false;
    Node* del = *pp;
    *pp = del->next;
    delete del;
    return true;
}
```

> **懒删除要点**：开放定址表不能直接把待删槽位置 `EMPTY`（会截断同义词探测链）。删除时置 `DELETED`；查找时遇到 `DELETED` 继续向后探，直到遇到 `EMPTY` 才判定失败；插入时须先查重确认不在表中，再放入探测序列首个 `EMPTY` 或 `DELETED` 槽位。

---

## 四、高频易错点清单（交题前逐条自检）

1. **二分死循环与溢出**：
   - 哪边写 `= mid`，`mid` 就必须往另一边偏：`r = mid` 配向下取整 `l + (r - l) / 2`；`l = mid` 配向上取整 `l + (r - l + 1) / 2`。
   - 永远不要写 `(l + r) / 2` 或 `mid * mid`（`int` 溢出），用 `l + (r - l) / 2` 和 `long long`。
2. **折半查找边界**：基础折半循环条件是 `low <= high`，更新必须写 `mid - 1` 与 `mid + 1`；查找区间必须**先保证有序**。
3. **散列表失败 ASL 的分母**：除留余数法 $H(k) = k \bmod p$ 中，散列函数只产生 $0 \dots p-1$ 共 $p$ 个初始地址，因此**查找失败 ASL 的分母一定是 $p$**，既不是表长 $m$（例如课件经典例题 $m = 12, p = 11$），也不是关键字个数 $n$！
4. **折半判定树失败 ASL 的分母**：$n$ 个内部结点有 $n + 1$ 个外部失败结点，失败比较次数等于失败结点**双亲的层数**，分母是 **$n + 1$**。
5. **二次探测负数取模**：$d - i^2$ 可能为负，C++ 中 `-5 % 11 == -5`，必须写 `((d - i * i) % m + m) % m`。
6. **STL `unordered_map` 陷阱**：只查询键是否存在时用 `find`/`count`，切忌用 `mp[k]`（会隐式插入默认值 `0`）；需要按 key 有序输出或防止哈希卡常时改用 `std::map`。
7. **浮点数输出精度**：输出保留两位小数时同时写 `cout << fixed << setprecision(2) << val`，避免 `setprecision` 变成有效数字位数。
