# 第2章 线性表

> 线性表是数据结构课程的基石，涵盖**顺序表（数组）**与**链表（单链表、双链表、循环链表）**两大存储结构。机试中顺序表重点考**双指针 $O(n)$ 原地变换与有序归并**，链表重点考**指针安全维护（防断链、防成环、防空指针）**。
>
> **提醒**：所有代码遵循 C++17 标准且**禁用 `<bits/stdc++.h>`**，头文件按需显式列出。

---

## 一、考点清单表

| 考点编号 | 考点名称 | 考频 | 核心内容与目标 | 对应练习 |
| :---: | :--- | :---: | :--- | :--- |
| **K02-01** | 顺序表双指针扫描、删除与有序合并 | 高 | 交替扫描划分（负数在前/奇偶分离）；$O(n)$ 原地删除指定值；双指针 $O(n+m)$ 合并两个有序顺序表 | `P0202` 合并两个有序顺序表 |
| **K02-02** | 单链表建表、增删、逆置、归并与判环 | 高 | 尾插法/头插法建表；按位查找与插删；头插法/三指针原地逆置；哨兵穿针引线合并有序链表；快慢指针判环与找入口 | `P0201` 单链表原地反转、`P0203` 合并两个递增有序单链表 |
| **K02-03** | 循环链表、双链表与约瑟夫环 | 高 | 循环链表终止条件；双向链表四指针插删顺序；约瑟夫环出列模拟与数学递推 | `P0204` 约瑟夫环出列序列 |

---

## 二、必背代码模板（无万能头）

### 2.1 顺序表：双指针交替扫描（2.1.2）

```cpp
// 所需头文件: <utility> <vector>
#include <utility>
#include <vector>
using namespace std;

// 负数移到前面、非负数移到后面，O(n) 原地
void partitionNeg(vector<int> &a) {
    int i = 0, j = (int)a.size() - 1;
    while (i < j) {
        while (i < j && a[i] < 0) i++;     // 内层必须带 i < j 防止越界
        while (i < j && a[j] >= 0) j--;
        if (i < j) swap(a[i++], a[j--]);
    }
}

// 变式：奇数在前、偶数在后（注意负奇数 % 2 == -1，不能写 == 1）
void oddFirst(vector<int> &a) {
    int i = 0, j = (int)a.size() - 1;
    while (i < j) {
        while (i < j && a[i] % 2 != 0) i++;
        while (i < j && a[j] % 2 == 0) j--;
        if (i < j) swap(a[i++], a[j--]);
    }
}
```

### 2.2 顺序表：原地删除所有值为 $x$ 的元素（2.1.3）

```cpp
// 所需头文件: <vector>
#include <vector>
using namespace std;

// 快慢指针（保留法）：k 表示保留下来的元素个数，每个元素最多移动一次，O(n)
void removeAllX(vector<int> &a, int x) {
    int k = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        if (a[i] != x) a[k++] = a[i];      // 换掉条件即可删 [s, t] 区间或删 0
    }
    a.resize(k);
}
```

### 2.3 顺序表：合并两个非递减有序表（2.1.7）

```cpp
// 所需头文件: <vector>
#include <vector>
using namespace std;

vector<int> mergeSortedArrays(const vector<int> &A, const vector<int> &B) {
    vector<int> C;
    C.reserve(A.size() + B.size());
    size_t i = 0, j = 0;
    while (i < A.size() && j < B.size()) {
        if (A[i] <= B[j]) C.push_back(A[i++]);
        else C.push_back(B[j++]);
    }
    while (i < A.size()) C.push_back(A[i++]);  // 剩下的半段一定记得抄完
    while (j < B.size()) C.push_back(B[j++]);
    return C;
}
```

### 2.4 带头结点单链表：尾插法与头插法建表（2.2.1）

```cpp
// 所需头文件: <vector>
#include <vector>
using namespace std;

struct Node {
    int data;
    Node *next;
    Node(int d = 0, Node *n = nullptr) : data(d), next(n) {}
};

// 尾插法：保持输入顺序，rear 始终指向当前表尾
Node *buildTail(const vector<int> &a) {
    Node *head = new Node();        // 头结点，不存有效数据
    Node *rear = head;
    for (int x : a) {
        rear->next = new Node(x);
        rear = rear->next;
    }
    return head;
}

// 头插法：新结点插在头结点之后，结果与输入逆序
Node *buildHead(const vector<int> &a) {
    Node *head = new Node();
    for (int x : a) {
        head->next = new Node(x, head->next);
    }
    return head;
}
```

### 2.5 单链表：按位查找、按位插入与按位删除（2.2.3）

```cpp
// 所需头文件: 依赖上述 Node 定义

// 返回第 i 个结点（i 从 1 起；i == 0 返回头结点），越界返回 nullptr
Node *getAt(Node *head, int i) {
    if (i < 0) return nullptr;
    Node *p = head;
    for (int j = 0; p && j < i; j++) p = p->next;
    return p;
}

// 在第 i 个位置插入 x（1 <= i <= 表长 + 1）：先找到前驱第 i - 1 个结点
bool insertAt(Node *head, int i, int x) {
    Node *pre = getAt(head, i - 1);
    if (!pre) return false;
    pre->next = new Node(x, pre->next);     // 先连后继再改 pre->next
    return true;
}

// 删除第 i 个结点（1 <= i <= 表长）
bool deleteAt(Node *head, int i, int &x) {
    Node *pre = getAt(head, i - 1);
    if (!pre || !pre->next) return false;
    Node *q = pre->next;
    x = q->data;
    pre->next = q->next;
    delete q;                               // 先改指针再释放内存
    return true;
}
```

### 2.6 单链表原地逆置：三指针与头插法（2.2.4）

```cpp
// 所需头文件: 依赖 Node / ListNode 定义

// 方法一：三指针迭代（不带头结点，first 为首数据结点，返回新表头）
Node *reverseIter(Node *first) {
    Node *pre = nullptr, *cur = first;
    while (cur) {
        Node *nxt = cur->next;   // 1. 先保存后继，防止断链
        cur->next = pre;         // 2. 当前结点掉头
        pre = cur;               // 3. pre、cur 同步前进
        cur = nxt;
    }
    return pre;
}

// 方法二：头插法逆置（带头结点 head）
void reverseByHeadInsert(Node *head) {
    Node *p = head->next;
    head->next = nullptr;        // 先断开头结点，防止原首结点成环
    while (p) {
        Node *q = p->next;
        p->next = head->next;
        head->next = p;
        p = q;
    }
}
```

### 2.7 有序单链表原地合并（2.2.5）

```cpp
// 所需头文件: 依赖 Node 定义

// 不带头结点版本（使用栈上哨兵 dummy，原地穿针引线，不新建数据结点）
Node *mergeTwoLists(Node *l1, Node *l2) {
    Node dummy(0);
    Node *rear = &dummy;
    while (l1 && l2) {
        if (l1->data <= l2->data) {
            rear->next = l1;
            l1 = l1->next;
        } else {
            rear->next = l2;
            l2 = l2->next;
        }
        rear = rear->next;
    }
    rear->next = l1 ? l1 : l2;   // 剩余一整段直接挂在表尾
    return dummy.next;
}
```

### 2.8 快慢指针判环与寻找入环第一个结点（2.2.8）

```cpp
// 所需头文件: 依赖 Node 定义

bool hasCycle(Node *first) {
    Node *slow = first, *fast = first;
    while (fast && fast->next) {     // 必须先判 fast 再判 fast->next
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}

// 首次相遇后，一指针回起点，两指针同步每次走一步，再次相遇即为环入口
Node *cycleEntry(Node *first) {
    Node *slow = first, *fast = first;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            Node *p = first;
            while (p != slow) {
                p = p->next;
                slow = slow->next;
            }
            return p;
        }
    }
    return nullptr;
}
```

### 2.9 约瑟夫环：循环链表模拟与递推公式（2.3.4）

```cpp
// 所需头文件: <vector>
#include <vector>
using namespace std;

struct CNode {
    int data;
    CNode *next;
    CNode(int d = 0, CNode *n = nullptr) : data(d), next(n) {}
};

// 1. 不带头结点循环链表模拟完整出列顺序（结合取模防 m 远大于 n）
vector<int> josephusOrder(int n, int m) {
    CNode *first = new CNode(1), *rear = first;
    for (int i = 2; i <= n; i++) rear = rear->next = new CNode(i);
    rear->next = first;              // 首尾相接成环

    vector<int> order;
    order.reserve(n);
    CNode *pre = rear;               // pre 始终停在“下一个报数人”的前驱
    for (int remain = n; remain >= 1; remain--) {
        int steps = (m - 1) % remain;
        for (int i = 0; i < steps; i++) pre = pre->next;
        CNode *q = pre->next;        // q 报到 m，出列
        order.push_back(q->data);
        pre->next = q->next;
        delete q;
    }
    return order;
}

// 2. 若只求最后剩下的一个人（编号 1..n）：O(n) 递推公式
int josephusLast(int n, int m) {
    int f = 0;                       // 0-based: f(1) = 0, f(k) = (f(k-1) + m) % k
    for (int k = 2; k <= n; k++) f = (f + m) % k;
    return f + 1;
}
```

---

## 三、易错点清单

1. **单链表修改 `cur->next` 前未先保存后继**：反转、摘链、头插时，必须在改 `cur->next` 之前先用 `nxt = cur->next` 记住下一个结点，否则后半条链表直接丢失。
2. **反转后原首结点未置空导致自环死循环**：头插法逆置前必须先把 `head->next = nullptr`；三指针逆置时 `pre` 初始必须为 `nullptr`。
3. **忘记处理空链表与单结点链表**：函数模式里 `head == nullptr`、`l1 == nullptr`、`n == 0` 必考，直接解引用 `head->next` 会立刻 RE（段错误）。
4. **有序合并忘记拼接剩余半段**：`while (i < n && j < m)` 结束后，两个表必有一个还有剩余元素，顺序表需要再写两个 `while`，单链表直接 `rear->next = l1 ? l1 : l2;`。
5. **快慢指针循环条件漏判 `fast->next`**：必须写 `while (fast && fast->next)`，只写 `while (fast)` 在偶数长度链表末尾执行 `fast->next->next` 会空指针崩溃。
6. **负奇数取模陷阱**：C++ 中 `-3 % 2 == -1` 而非 `1`，判断奇数务必写 `x % 2 != 0`。
7. **循环链表终止条件写错**：循环链表没有 `nullptr` 结尾，遍历判断不能写 `p != nullptr`，而应判断是否回到起点或按剩余结点数 `remain` 控制循环。
8. **约瑟夫环仅剩 1 人时自删指针悬挂**：删除最后一个结点 `q` 时 `pre == q`，`delete q` 后切勿再解引用 `pre`；用 `remain` 控制外层循环次数最安全。
