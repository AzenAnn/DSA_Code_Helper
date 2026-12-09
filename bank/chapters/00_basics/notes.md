# 第0章 机试基本功

> 机试与笔试最大的不同在于：**程序必须真实编译通过并输出完全符合格式的结果**。思路完全正确，却因为少写头文件、少吃一个换行符、行末多输出空格或 `int` 溢出而丢分，是机试中最可惜的情况。
>
> **学校 OJ 特别提醒**：编译标准为 C++17（`g++`），**禁用万能头 `#include <bits/stdc++.h>`**，用到什么标准库功能就显式包含对应的头文件。

---

## 一、考点清单表

| 考点编号 | 考点名称 | 考频 | 核心内容与目标 | 对应练习 |
| :---: | :--- | :---: | :--- | :--- |
| **K00-01** | 复杂度估算、基础数论与防溢出 | 高 | 依据数据范围判断可行复杂度；欧几里得算法求 GCD；先除后乘防溢出求 LCM；`int` / `long long` 边界 | `P0001` 最大公约数与最小公倍数 |
| **K00-02** | 禁用万能头、快读、多组数据与格式化 I/O | 高 | 常用标准头文件速查；`sync_with_stdio(false)` 与 EOF 读入；`cin` 与 `getline` 混用吃换行；`stringstream` 切分；行末无空格与小数格式化 | `P0002` 整行不定长整数统计与格式化输出 |
| **K00-03** | 常见数据结构输入建构 | 高 | 单链表尾插读入；层序带 `null` 建二叉树；先序带 `#` 建二叉树；无向/有向图邻接矩阵与邻接表读入 | 后续各章链表/树/图题目的通用建构框架 |

### 1.1 禁用万能头：常用头文件速查表

编译报错 `'xxx' was not declared in this scope` 或 `'xxx' is not a member of 'std'` 时，优先对照下表补齐头文件：

| 头文件 | 常用内容 |
| :--- | :--- |
| `<iostream>` | `cin`、`cout`、`cerr`、`ios::sync_with_stdio`、`fixed` |
| `<cstdio>` | `scanf`、`printf`、`getchar` |
| `<string>` | `string`、`getline`、`to_string`、`stoi`、`stoll` |
| `<sstream>` | `stringstream` |
| `<iomanip>` | `setprecision`、`setw`、`setfill` |
| `<vector>` | `vector` |
| `<list>` | `list` |
| `<stack>` / `<queue>` / `<deque>` | `stack`；`queue`、`priority_queue`；`deque` |
| `<map>` / `<set>` | `map`、`multimap`；`set`、`multiset` |
| `<unordered_map>` / `<unordered_set>` | `unordered_map`、`unordered_set` |
| `<algorithm>` | `sort`、`stable_sort`、`reverse`、`max`、`min`、`find`、`unique`、`lower_bound`、`upper_bound`、`next_permutation` |
| `<numeric>` | `accumulate`、`iota`、`gcd`、`lcm`（C++17） |
| `<utility>` | `pair`、`swap` |
| `<functional>` | `greater`、`function` |
| `<climits>` | `INT_MAX`、`INT_MIN`、`LLONG_MAX`、`LLONG_MIN` |
| `<cstring>` | `memset`、`strlen`、`strcmp`、`strcpy` |
| `<cctype>` | `isdigit`、`isalpha`、`tolower`、`toupper` |
| `<cmath>` | `sqrt`、`pow`、`fabs` |
| `<cstdlib>` | `abs`（整数）、`rand` |

### 1.2 根据数据范围估算复杂度

经验值：**1 秒大约可做 $10^8$ 次简单运算**；`int` 上限约 $2.1 \times 10^9$，`long long` 上限约 $9.2 \times 10^{18}$。

| 数据规模 $n$ | 可接受时间复杂度 | 常见算法 |
| :--- | :--- | :--- |
| $n \le 10$ | $O(n!)$ | 全排列枚举 |
| $n \le 20$ | $O(2^n)$ | 状态压缩、子集搜索 |
| $n \le 500$ | $O(n^3)$ | Floyd、三重循环 |
| $n \le 5000$ | $O(n^2)$ | 双重循环、朴素 Dijkstra / Prim |
| $n \le 10^6$ | $O(n \log n)$ | 排序、堆、二分、归并、堆优化 Dijkstra |
| $n \le 10^8$ | $O(n)$ | 一趟扫描、双指针、哈希 |
| $n > 10^8$ | $O(\log n)$ 或 $O(1)$ | 二分、欧几里得、数学公式 |

---

## 二、必背代码模板（无万能头）

### 2.1 欧几里得算法求 GCD 与防溢出 LCM（0.1.1）

```cpp
// 所需头文件: <iostream>
#include <iostream>
using namespace std;

// 迭代版欧几里得算法：O(log min(m, n))
long long gcdIter(long long m, long long n) {
    while (n != 0) {
        long long r = m % n;
        m = n;
        n = r;
    }
    return m;
}

// 递归版欧几里得算法
long long gcdRec(long long m, long long n) {
    return n == 0 ? m : gcdRec(n, m % n);
}

// 最小公倍数：务必先除后乘，防止 m * n 溢出
long long lcmSafe(long long m, long long n) {
    return m / gcdIter(m, n) * n;
}
```

### 2.2 快读与读到文件末尾 EOF（0.2.2）

```cpp
// 所需头文件: <iostream>
#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);  // 关闭与 C 标准 I/O 的同步，大幅加速 cin/cout
    cin.tie(nullptr);             // 解除 cin 与 cout 的绑定
    long long x, sum = 0;
    int cnt = 0;
    while (cin >> x) {            // 读到文件尾（EOF）自动退出循环
        sum += x;
        cnt++;
    }
    cout << cnt << ' ' << sum << '\n';
    return 0;
}
```

### 2.3 多组数据处理模板（0.2.3）

```cpp
// 所需头文件: <algorithm> <climits> <iostream>
#include <algorithm>
#include <climits>
#include <iostream>
using namespace std;

int solve() {                     // 每组逻辑拆成函数，局部变量自动重新初始化
    int n;
    cin >> n;
    int best = INT_MIN;           // 切忌初值写 0，防止全为负数时出错
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        best = max(best, x);
    }
    return best;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int T;
    cin >> T;
    for (int t = 1; t <= T; t++) {
        cout << "Case " << t << ": " << solve() << '\n';
    }
    return 0;
}
// 变式：以 0 0 结束的多组数据
// while (cin >> n >> m && (n || m)) { ... }
```

### 2.4 整行读入：`getline` 与 `stringstream`（0.2.4）

```cpp
// 所需头文件: <iostream> <sstream> <string>
#include <iostream>
#include <sstream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    string line;
    getline(cin, line);           // 关键！吃掉 cin >> n 残留的行末换行符
    for (int i = 0; i < n; i++) {
        getline(cin, line);       // 读取一整行（包含空格）
        stringstream ss(line);    // 将这一行包装成字符串流，再用 >> 按空白切分
        string w, longest;
        int cnt = 0;
        while (ss >> w) {
            cnt++;
            if (w.size() > longest.size()) longest = w;
        }
        cout << cnt << ' ' << longest << '\n';
    }
    return 0;
}
```

### 2.5 输出格式化：行末无空格、保留小数、补零对齐（0.2.5）

```cpp
// 所需头文件: <iomanip> <iostream> <numeric> <vector>
#include <iomanip>
#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

void formatDemo(const vector<double> &a) {
    int n = (int)a.size();
    // 1. 元素之间一个空格，行末无多余空格
    for (int i = 0; i < n; i++) {
        if (i > 0) cout << ' ';
        cout << a[i];
    }
    cout << '\n';

    // 2. 保留两位小数（四舍五入）
    double avg = accumulate(a.begin(), a.end(), 0.0) / n;
    cout << fixed << setprecision(2) << avg << '\n';
    cout.unsetf(ios::fixed);      // fixed 一旦设置持续生效，后续不需要时可恢复
    cout << setprecision(6);

    // 3. 补零（setw 只对紧接着的下一项生效）
    int y = 2026, m = 3, d = 5;
    cout << setfill('0') << setw(4) << y << '-'
         << setw(2) << m << '-' << setw(2) << d << setfill(' ') << '\n';
}
```

### 2.6 按层序序列建二叉树（`null` 表示空结点）（0.3.2）

```cpp
// 所需头文件: <iostream> <queue> <sstream> <string> <vector>
#include <iostream>
#include <queue>
#include <sstream>
#include <string>
#include <vector>
using namespace std;

struct TreeNode {
    int val;
    TreeNode *left = nullptr, *right = nullptr;
    TreeNode(int v) : val(v) {}
};

// tokens 例如 {"1", "2", "3", "null", "4"}
TreeNode *buildLevel(const vector<string> &tokens) {
    if (tokens.empty() || tokens[0] == "null") return nullptr;
    TreeNode *root = new TreeNode(stoi(tokens[0]));
    queue<TreeNode *> q;
    q.push(root);
    size_t i = 1;
    while (!q.empty() && i < tokens.size()) {
        TreeNode *cur = q.front();
        q.pop();
        if (i < tokens.size() && tokens[i] != "null") {
            cur->left = new TreeNode(stoi(tokens[i]));
            q.push(cur->left);
        }
        i++;
        if (i < tokens.size() && tokens[i] != "null") {
            cur->right = new TreeNode(stoi(tokens[i]));
            q.push(cur->right);
        }
        i++;
    }
    return root;
}

// 配合整行读入：
// string line, w;
// getline(cin, line);
// stringstream ss(line);
// vector<string> tokens;
// while (ss >> w) tokens.push_back(w);
```

### 2.7 按带空标记的先序序列建二叉树（`#` 表示空）（0.3.3）

```cpp
// 所需头文件: <iostream> <string>
#include <iostream>
#include <string>
using namespace std;

struct BNode {
    char data;
    BNode *left = nullptr, *right = nullptr;
    BNode(char c) : data(c) {}
};

// pos 必须传引用，确保各层递归共享当前读取位置
BNode *buildPre(const string &s, int &pos) {
    char c = s[pos++];
    if (c == '#') return nullptr;
    BNode *t = new BNode(c);
    t->left = buildPre(s, pos);
    t->right = buildPre(s, pos);
    return t;
}
```

### 2.8 图的读入：邻接矩阵与 `vector` 邻接表（0.3.4）

```cpp
// 所需头文件: <algorithm> <iostream> <vector>
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

const int MAXN = 105;
int g[MAXN][MAXN];         // 邻接矩阵：无权图存 0/1，带权图无边存 INF
vector<int> adj[MAXN];     // 邻接表：adj[u] 存顶点 u 的所有邻居

void readGraph(int n, int m) {
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        g[u][v] = g[v][u] = 1;  // 无向图存双向；有向图只存 u -> v
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    // 题目要求“按编号从小到大访问邻居”时排序
    for (int u = 1; u <= n; u++) {
        sort(adj[u].begin(), adj[u].end());
    }
}
```

---

## 三、易错点清单

1. **混用同步 I/O 导致输出错乱**：开启 `ios::sync_with_stdio(false); cin.tie(nullptr);` 后，**绝不能混用** `cin`/`cout` 与 `scanf`/`printf`。换行优先用 `'\n'` 而不是 `endl`（`endl` 频繁刷缓冲区容易 TLE）。
2. **`cin >> n` 后紧跟 `getline` 读出空串**：`cin >> n` 不会消耗行尾的 `\n`，必须先用一次 `getline(cin, dummy)` 或 `cin.ignore(...)` 吃掉换行符（注意：若存在合法空行，**不要**用 `cin >> ws`，否则会把后面的空行一起吞掉）。
3. **Windows 换行符 `\r\n`**：在 Windows 生成的数据里，`getline` 末尾可能残留 `'\r'`，直接比较字符串时会出错；使用 `stringstream >>` 提取 token 可自动忽略 `\r`。
4. **先乘后除导致 `int`/`long long` 溢出**：计算最小公倍数写成 `a * b / gcd(a, b)` 会先溢出，应写 `a / gcd(a, b) * b`；两个 `int` 相乘再赋给 `long long` 已经晚了，应写成 `1LL * a * b`。
5. **整数除法与 `-0.00`**：求平均值写 `sum / cnt` 会整除截断，应写 `1.0 * sum / cnt` 或 `static_cast<double>(sum) / cnt`；当和为 `0` 时避免出现 `-0.00`。
6. **多组数据未清空全局状态**：全局数组、`vector`、`visited`、计数器在每组开头必须清空，否则后一组受前一组残留数据污染。
7. **递归建树 `pos` 未传引用**：`buildPre(s, pos)` 中若 `pos` 按值传递，左子树消耗完的字符位置不会同步给右子树。
8. **OJ 常见结果速查**：
   - **CE**：漏头文件、使用了 `<bits/stdc++.h>`、变量名与标准库冲突（如 `next`、`count`、`y1`）。
   - **WA**：边界未考虑（$n=0$、$n=1$、空行、全负数）、`int` 溢出、行末多空格或小数位数不对。
   - **RE**：数组越界、空指针解引用、除以 0、函数内开超大局部数组爆栈。
   - **TLE**：复杂度过高、死循环、大数据未关 I/O 同步或大量使用 `endl`。
