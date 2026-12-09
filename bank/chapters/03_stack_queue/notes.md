# 第3章 栈和队列

> 本章代码均遵循机试规范：**禁止使用 `<bits/stdc++.h>`**，按需引入 `<iostream>`、`<stack>`、`<queue>`、`<deque>`、`<string>`、`<vector>`、`<cctype>`、`<utility>` 等标准头文件。

## 考点清单

| 知识点编号 | 核心考点 | 考察形式与高频题型 | 掌握要求 |
| :--- | :--- | :--- | :--- |
| `K03-01` | 栈与队列的存储实现、括号匹配与出栈序列 | 顺序栈、循环队列判空/判满与长度公式、多种括号合法性检验、出栈序列合法性判断 | 必背 |
| `K03-02` | 栈与表达式求值 | 中缀转后缀（逆波兰式）、后缀表达式求值、双栈直接计算中缀表达式 | 必背 |
| `K03-03` | 队列应用：BFS 与单调队列 | 迷宫/网格图 BFS 最短步数及路径还原、滑动窗口最大值（`deque` 维护单调队列） | 必背 |

---

## 必背代码模板

> **手册约定**：实际做应用题时优先使用 STL 的 `stack`、`queue`、`deque`；手写顺序栈约定 `top` 指向栈顶元素（空栈 `top = -1`），手写循环队列按课件约定 `front` 指向队头元素的前一个位置、`rear` 指向队尾元素，**空一格判满**。

### 1. 顺序栈（3.1.1）

```cpp
// 需包含: <iostream>
const int MAXSIZE = 1005;
struct SeqStack {
    int data[MAXSIZE];
    int top;                    // 栈顶元素的下标，空栈为 -1
};

void init(SeqStack &s) { s.top = -1; }
bool empty(const SeqStack &s) { return s.top == -1; }
bool full(const SeqStack &s) { return s.top == MAXSIZE - 1; }

bool push(SeqStack &s, int x) {
    if (full(s)) return false;  // 上溢
    s.data[++s.top] = x;        // 先移 top，再放元素
    return true;
}

bool pop(SeqStack &s, int &x) {
    if (empty(s)) return false; // 下溢
    x = s.data[s.top--];        // 先取元素，再移 top
    return true;
}

bool getTop(const SeqStack &s, int &x) {
    if (empty(s)) return false;
    x = s.data[s.top];          // 只看不删
    return true;
}
```

### 2. 循环队列（3.2.1，空一格判满）

- **队空**：`front == rear`
- **队满**：`(rear + 1) % MAXSIZE == front`（最多存 `MAXSIZE - 1` 个元素）
- **队列长度**：`(rear - front + MAXSIZE) % MAXSIZE`
- **另两种不浪费单元的方案**：① 增设元素个数 `count`（队空 `count == 0`，队满 `count == MAXSIZE`）；② 增设标志 `tag` 记录最近一次是入队（`1`）还是出队（`0`），`front == rear && tag == 1` 为满、`tag == 0` 为空。

```cpp
// 需包含: <iostream>
const int MAXSIZE = 1005;
// 办法一（课件）：牺牲一个单元。front 指向队头元素的前一个位置，rear 指向队尾元素
struct CQueue {
    int data[MAXSIZE];
    int front, rear;
};

void init(CQueue &q) { q.front = q.rear = 0; }
bool empty(const CQueue &q) { return q.front == q.rear; }
bool full(const CQueue &q) { return (q.rear + 1) % MAXSIZE == q.front; }
int length(const CQueue &q) { return (q.rear - q.front + MAXSIZE) % MAXSIZE; }

bool enQueue(CQueue &q, int x) {
    if (full(q)) return false;
    q.rear = (q.rear + 1) % MAXSIZE;   // 循环意义下的加 1
    q.data[q.rear] = x;
    return true;
}

bool deQueue(CQueue &q, int &x) {
    if (empty(q)) return false;
    q.front = (q.front + 1) % MAXSIZE;
    x = q.data[q.front];
    return true;
}
```

### 3. 括号匹配（3.3.1）

```cpp
// 需包含: <stack> <string>
bool matched(const string &s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);
        } else if (c == ')' || c == ']' || c == '}') {
            if (st.empty()) return false;              // 右括号多了
            char t = st.top();
            st.pop();
            if ((c == ')' && t != '(') ||
                (c == ']' && t != '[') ||
                (c == '}' && t != '{'))
                return false;                          // 类型不配对
        }                                              // 其他字符跳过
    }
    return st.empty();                                 // 左括号多了也不行
}
```

### 4. 中缀表达式转后缀表达式（3.3.3）

```cpp
// 需包含: <cctype> <stack> <string> <vector>
int prec(char op) {
    return (op == '*' || op == '/') ? 2 : (op == '+' || op == '-') ? 1 : 0;
}

vector<string> toPostfix(const string &s) {
    vector<string> out;
    stack<char> ops;
    for (size_t i = 0; i < s.size(); i++) {
        char c = s[i];
        if (c == ' ') continue;
        if (isdigit(static_cast<unsigned char>(c))) {  // 读一个完整的多位数
            string num;
            while (i < s.size() && isdigit(static_cast<unsigned char>(s[i])))
                num += s[i++];
            i--;
            out.push_back(num);
        } else if (c == '(') {
            ops.push(c);                               // 左括号直接进栈
        } else if (c == ')') {
            while (ops.top() != '(') {                 // 弹出到左括号为止
                out.push_back(string(1, ops.top()));
                ops.pop();
            }
            ops.pop();                                 // 左括号丢掉，不输出
        } else {                                       // + - * /
            while (!ops.empty() && prec(ops.top()) >= prec(c)) {
                out.push_back(string(1, ops.top()));   // 同级也要弹出（左结合）
                ops.pop();
            }
            ops.push(c);
        }
    }
    while (!ops.empty()) {                             // 剩下的运算符依次输出
        out.push_back(string(1, ops.top()));
        ops.pop();
    }
    return out;
}
```

### 5. 直接计算中缀表达式（3.3.5，双栈法）

```cpp
// 需包含: <cctype> <stack> <string>
stack<long long> nums;
stack<char> ops;

int prec(char op) {
    return (op == '*' || op == '/') ? 2 : (op == '+' || op == '-') ? 1 : 0;
}

void calc() {                                   // 用栈顶运算符算一次
    long long b = nums.top(); nums.pop();       // 先弹出的是右运算数
    long long a = nums.top(); nums.pop();       // 后弹出的是左运算数
    char op = ops.top(); ops.pop();
    if (op == '+') nums.push(a + b);
    else if (op == '-') nums.push(a - b);
    else if (op == '*') nums.push(a * b);
    else nums.push(a / b);
}

long long evalInfix(const string &s) {
    nums = {};
    ops = {};
    for (size_t i = 0; i < s.size(); i++) {
        char c = s[i];
        if (c == ' ' || c == '\r' || c == '\t') continue;
        if (isdigit(static_cast<unsigned char>(c))) {
            long long v = 0;
            while (i < s.size() && isdigit(static_cast<unsigned char>(s[i])))
                v = v * 10 + (s[i++] - '0');
            i--;
            nums.push(v);
        } else if (c == '(') {
            ops.push(c);
        } else if (c == ')') {
            while (ops.top() != '(') calc();
            ops.pop();
        } else {
            while (!ops.empty() && prec(ops.top()) >= prec(c)) calc();
            ops.push(c);
        }
    }
    while (!ops.empty()) calc();
    return nums.top();
}
```

### 6. 出栈序列合法性检验（3.3.6）

> **选择题速判规律**：对于 1..n 依次进栈的序列，若出栈序列合法，则任意元素 $x$ **后面**所有比 $x$ 小的元素，必须按**严格递减**顺序出现（例如 `3 1 2` 不合法，因 `3` 后的 `1, 2` 递增）。

```cpp
// 需包含: <stack> <string> <vector>
bool checkStackSeq(const vector<int> &out, string &opsSeq) {
    stack<int> st;
    int next = 1;                          // 下一个要进栈的数
    opsSeq.clear();
    for (int x : out) {
        while ((st.empty() || st.top() != x) && next <= (int)out.size()) {
            st.push(next++);
            opsSeq += 'S';                 // S：进栈
        }
        if (st.top() != x) return false;   // 进完了栈顶还不是 x
        st.pop();
        opsSeq += 'X';                     // X：出栈
    }
    return true;
}
```

### 7. 迷宫 BFS 求最短路径并还原（3.5.4）

```cpp
// 需包含: <queue> <utility> <vector>
const int dx[4] = {0, 1, 0, -1};
const int dy[4] = {1, 0, -1, 0};

// g[x][y] == 0 为通路，1 为障碍
int bfsMaze(const vector<vector<int>> &g, int sx, int sy, int ex, int ey) {
    int R = (int)g.size(), C = (int)g[0].size();
    if (g[sx][sy] == 1 || g[ex][ey] == 1) return -1;
    vector<vector<int>> dist(R, vector<int>(C, -1));
    queue<pair<int, int>> q;
    q.push({sx, sy});
    dist[sx][sy] = 0;                       // 入队时即标记距离
    while (!q.empty()) {
        auto [x, y] = q.front();
        q.pop();
        if (x == ex && y == ey) return dist[x][y];
        for (int d = 0; d < 4; d++) {
            int nx = x + dx[d], ny = y + dy[d];
            if (nx >= 0 && nx < R && ny >= 0 && ny < C &&
                g[nx][ny] == 0 && dist[nx][ny] == -1) {
                dist[nx][ny] = dist[x][y] + 1;
                q.push({nx, ny});
            }
        }
    }
    return -1;
}
```

> 若题目需要还原最短路径，可额外开 `pre[R][C]` 在 `dist[nx][ny] = dist[x][y] + 1` 时记录 `pre[nx][ny] = {x, y}`，最后从 `(ex, ey)` 沿 `pre` 倒推回 `(sx, sy)`。

### 8. 单调队列：滑动窗口最大值（3.5.5）

```cpp
// 需包含: <deque> <vector>
// 队内存储下标，对应元素值从队头到队尾单调递减，队头即为当前窗口最大值
vector<int> slidingMax(const vector<int> &a, int k) {
    deque<int> dq;
    vector<int> res;
    for (int i = 0; i < (int)a.size(); i++) {
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (dq.front() <= i - k) dq.pop_front();   // 队头已滑出窗口
        if (i >= k - 1) res.push_back(a[dq.front()]);
    }
    return res;
}
```

---

## 易错点清单

1. **顺序栈 `++top` 与 `top++` 写反**：空栈 `top = -1` 时，进栈必须先加再放（`data[++top] = x`），出栈必须先取再减（`x = data[top--]`）。
2. **循环队列的约定不配套**：不同教材对 `front`/`rear` 指向的定义不同，判空、判满、入队、出队必须一致；循环加 1 别忘 `% MAXSIZE`，求长度别忘 `+ MAXSIZE` 再取模。
3. **括号匹配两大经典漏判**：① 遇右括号先判 `st.empty()` 再 `top()`，防止空栈崩溃；② 扫描结束后必须检查 `st.empty()`，否则 `((()` 会误判合法。
4. **中缀转后缀/求值四大坑**：
   - 多位数必须一次读完，读完后 `i--` 退回一位，避免被外层 `for` 的 `i++` 跳过下一个符号；
   - 同优先级左结合运算符必须弹出（写 `>=` 而非 `>`）；
   - 从数栈弹出两个操作数时，**先弹出的是右运算数 `b`，后弹出的是左运算数 `a`**，减法和除法顺序反了必错；
   - 多组数据时，全局栈 `nums`/`ops` 每组必须清空；中间运算可能超 `int`，统一用 `long long`。
5. **BFS 必须入队时标记 `visited`/`dist`**：如果在出队时才标记，同一个格子会被多次入队导致 TLE/MLE。
6. **BFS 起点/终点边界**：注意判断起点本身是否为障碍、起点是否等于终点（步数为 `0`）。
7. **单调队列存下标而非值**：队列里必须存**下标**才能判断队头元素是否已滑出窗口（`dq.front() <= i - k`）。
8. **STL `stack`/`queue` 常见误用**：`pop()` 返回 `void`，必须先 `top()`/`front()` 再 `pop()`；`queue` 取队头是 `front()` 而非 `top()`。
