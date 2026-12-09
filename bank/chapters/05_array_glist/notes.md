# 第5章 数组和广义表

> 本章代码均遵循机试规范：**禁止使用 `<bits/stdc++.h>`**，按需引入 `<iostream>`、`<vector>`、`<algorithm>`、`<cmath>`、`<cstdlib>`、`<utility>` 等标准头文件。

## 考点清单

| 知识点编号 | 核心考点 | 考察形式与高频题型 | 掌握要求 |
| :--- | :--- | :--- | :--- |
| `K05-01` | 数组地址映射、特殊矩阵压缩与稀疏矩阵转置 | 行/列优先地址公式、对称/三对角矩阵一维下标换算、三元组表普通转置与 `num`/`cpot` 快速转置 | 必背 |
| `K05-02` | 广义表与矩阵综合算法 | 广义表表头 `Head` / 表尾 `Tail` / 长度 / 深度递归、顺时针螺旋遍历、二维前缀和 | 必背 |

---

## 必背代码模板

### 1. 二维数组行优先与列优先地址公式（5.1.1）

设二维数组 $A[s..t][q..r]$ 首地址为 $\text{base}$，每个元素占 $c$ 个存储单元：
- **行优先**（每行有 $r - q + 1$ 个元素）：$\text{LOC}(i, j) = \text{base} + \big((i - s)(r - q + 1) + (j - q)\big) \times c$
- **列优先**（每列有 $t - s + 1$ 个元素）：$\text{LOC}(i, j) = \text{base} + \big((j - q)(t - s + 1) + (i - s)\big) \times c$

```cpp
// 需包含: <iostream>
struct Array2D {                // A[s..t][q..r]，首地址 base，每元素占 c 字节
    long long base;
    int c, s, t, q, r;
};

long long locRow(const Array2D &A, int i, int j) {
    long long h = (long long)(i - A.s) * (A.r - A.q + 1) + (j - A.q);
    return A.base + h * A.c;
}

long long locCol(const Array2D &A, int i, int j) {
    long long h = (long long)(j - A.q) * (A.t - A.s + 1) + (i - A.s);
    return A.base + h * A.c;
}
```

### 2. 对称矩阵与三对角矩阵压缩存储（5.2.1 & 5.2.3）

> **下标约定（课件 1-based）**：
> - **对称矩阵下三角按行存**入 `sa[1..n(n+1)/2]`：当 $i \ge j$ 时 $k = \dfrac{i(i - 1)}{2} + j$；上三角先交换 $i, j$。若题目改为 **0-based**（`0 <= i, j < n`，`sa[0..]`），公式为 $k = \dfrac{i(i + 1)}{2} + j$（$i \ge j$）。
> - **三对角矩阵按行存**入 `sa[1..3n-2]`（仅对 $|i - j| \le 1$ 有效）：$k = 2i + j - 2$；反算 $i = \lfloor k / 3 \rfloor + 1,\; j = k - 2i + 2$。

```cpp
// 需包含: <cmath> <cstdlib> <utility>
// (1) 对称矩阵（1-based 下三角按行存储）
int symIdx(int i, int j) {
    if (i < j) swap(i, j);
    return i * (i - 1) / 2 + j;
}
void symPos(int k, int &i, int &j) {
    i = (int)ceil((sqrt(8.0 * k + 1) - 1) / 2);
    j = k - i * (i - 1) / 2;
}

// (2) 三对角矩阵（1-based 按行存储，|i - j| <= 1）
int triIdx(int i, int j) { return 2 * i + j - 2; }
void triPos(int k, int &i, int &j) {
    i = k / 3 + 1;
    j = k - 2 * i + 2;
}
int triGet(const int sa[], int i, int j) {
    return abs(i - j) > 1 ? 0 : sa[triIdx(i, j)];
}
```

### 3. 稀疏矩阵三元组普通转置与快速转置（5.3.1 & 5.3.2）

> **手册约定**：矩阵行号、列号从 **1** 开始，三元组数组 `data[0..tn-1]` 从 **0** 开始按行优先有序排列。
> - 普通转置按原矩阵列号 `1..a.cn` 扫描整表，时间复杂度 $O(\text{cn} \cdot \text{tn})$。
> - 快速转置统计每列非零元个数 `num[col]`，通过前缀和求得每列在目标表中的起始下标 `cpot[col]`（`cpot[1] = 0`，`cpot[col] = cpot[col - 1] + num[col - 1]`），一趟放好，时间复杂度 $O(\text{cn} + \text{tn})$。

```cpp
// 需包含: <vector>
struct Triple {
    int row, col;               // 行号、列号（1-based）
    int value;                  // 非零元素值
};

struct TMatrix {
    int rn, cn, tn;             // 行数、列数、非零元个数
    vector<Triple> data;        // 按行优先排列，data[0..tn-1]
};

// (1) 普通转置：O(cn * tn)
void TransMatrix(const TMatrix &a, TMatrix &b) {
    b.rn = a.cn; b.cn = a.rn; b.tn = a.tn;
    b.data.resize(a.tn);
    int q = 0;
    for (int col = 1; col <= a.cn; col++) {
        for (int p = 0; p < a.tn; p++) {
            if (a.data[p].col == col) {
                b.data[q++] = {a.data[p].col, a.data[p].row, a.data[p].value};
            }
        }
    }
}

// (2) 快速转置（num + cpot）：O(cn + tn)
void FastTransMatrix(const TMatrix &a, TMatrix &b) {
    b.rn = a.cn; b.cn = a.rn; b.tn = a.tn;
    b.data.resize(a.tn);
    if (a.tn == 0) return;

    vector<int> num(a.cn + 1, 0);
    vector<int> cpot(a.cn + 1, 0);
    for (int p = 0; p < a.tn; p++) num[a.data[p].col]++;
    cpot[1] = 0;
    for (int col = 2; col <= a.cn; col++)
        cpot[col] = cpot[col - 1] + num[col - 1];

    vector<int> nextPos = cpot;
    for (int p = 0; p < a.tn; p++) {
        int col = a.data[p].col;
        int q = nextPos[col]++;
        b.data[q] = {a.data[p].col, a.data[p].row, a.data[p].value};
    }
}
```

### 4. 广义表表头/表尾/长度/深度递归（5.4.1 ~ 5.4.3）

> **核心概念**：
> - **长度**：最外层元素个数（顺着 `tp` 链数表结点个数）。空表 `()` 长度为 0，`(())` 长度为 1。
> - **深度**：括号的最大重数。原子深度为 `0`，空表 `()` 深度为 `1`，非空表深度为 `1 + max(各元素深度)`。
> - **表头 `Head(L)`**：非空表的第一个元素（可以是原子或子表）；**表尾 `Tail(L)`**：去掉表头后其余元素组成的**表**（一定带一层括号，可能是空表 `()`）。

```cpp
// 需包含: <algorithm>
struct GLNode {
    int tag;                    // 1 表示表结点，0 表示原子结点
    union {
        char value;             // 原子值
        struct {
            GLNode *hp, *tp;    // 表头指针、表尾指针
        } ptr;
    } Gdata;
};

GLNode *&hp(GLNode *p) { return p->Gdata.ptr.hp; }
GLNode *&tp(GLNode *p) { return p->Gdata.ptr.tp; }

GLNode *GetHead(GLNode *L) { return hp(L); }   // 前提：L 为非空表
GLNode *GetTail(GLNode *L) { return tp(L); }   // 前提：L 为非空表

int length(GLNode *L) {
    int n = 0;
    for (GLNode *p = L; p != nullptr; p = tp(p)) n++;
    return n;
}

int depth(GLNode *L);
int depthElem(GLNode *e) {
    if (e != nullptr && e->tag == 0) return 0; // 原子深度为 0
    return depth(e);                           // 子表递归求深度
}
int depth(GLNode *L) {
    int mx = 0;
    for (GLNode *p = L; p != nullptr; p = tp(p))
        mx = max(mx, depthElem(hp(p)));
    return mx + 1;                             // 空表直接返回 1
}
```

### 5. 螺旋矩阵与二维前缀和（5.5.2 & 5.5.4）

```cpp
// 需包含: <vector>
// (1) 顺时针螺旋输出：四条边界逐步收缩
vector<int> spiral(const vector<vector<int>> &a) {
    vector<int> res;
    int top = 0, bottom = (int)a.size() - 1;
    int left = 0, right = (int)a[0].size() - 1;
    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; j++) res.push_back(a[top][j]);
        top++;
        for (int i = top; i <= bottom; i++) res.push_back(a[i][right]);
        right--;
        if (top <= bottom) {                    // 防止单行重复输出
            for (int j = right; j >= left; j--) res.push_back(a[bottom][j]);
            bottom--;
        }
        if (left <= right) {                    // 防止单列重复输出
            for (int i = bottom; i >= top; i--) res.push_back(a[i][left]);
            left++;
        }
    }
    return res;
}

// (2) 二维前缀和（1-based 询问）
vector<vector<long long>> buildPrefix2D(const vector<vector<int>> &a) {
    int m = (int)a.size(), n = (int)a[0].size();
    vector<vector<long long>> s(m + 1, vector<long long>(n + 1, 0));
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            s[i][j] = s[i - 1][j] + s[i][j - 1] - s[i - 1][j - 1] + a[i - 1][j - 1];
    return s;
}
long long query2D(const vector<vector<long long>> &s, int x1, int y1, int x2, int y2) {
    return s[x2][y2] - s[x1 - 1][y2] - s[x2][y1 - 1] + s[x1 - 1][y1 - 1];
}
```

---

## 易错点清单

1. **行优先与列优先的乘数搞反**：行优先乘的是**每行元素个数（列数 $r - q + 1$）**，列优先乘的是**每列元素个数（行数 $t - s + 1$）**；下界不为 0 时先减去下界，长度记得 $+1$。
2. **对称矩阵 0-based 与 1-based 混淆**：1-based 下三角公式是 `i*(i-1)/2 + j`，0-based 是 `i*(i+1)/2 + j`；三对角矩阵公式 `k = 2i + j - 2` 仅在 `|i - j| <= 1` 时成立，带外元素直接返回 0。
3. **三元组转置函数参数漏引用**：按值传递 `TMatrix b` 无法把结果带出函数，必须写 `TMatrix &b`；快速转置中注意 `cpot[1] = 0`（对应 0-based `data[]` 下标）与课本 1-based `cpot[1] = 1` 的区别，且要处理 `tn == 0` 的全零稀疏矩阵。
4. **广义表 `()` 与 `(())` 混淆**：`()` 是空表，长度 0、深度 1；`(())` 包含 1 个空表元素，长度 1、深度 2。`Tail(((a,b),(c,d)))` 是 `((c,d))` 而非 `(c,d)`，因为表尾永远是广义表。
5. **螺旋矩阵单行/单列重复输出**：收缩完 `top++` 和 `right--` 后，走下边前必须判断 `if (top <= bottom)`，走左边前必须判断 `if (left <= right)`；写完务必用 $1 \times n$ 和 $m \times 1$ 验证。
6. **二维前缀和下标偏 1 与溢出**：查询 `(x1, y1)~(x2, y2)` 减去的是 `x1 - 1` 和 `y1 - 1`，不是 `x1` 和 `y1`；前缀和数组必须开 `long long`。
