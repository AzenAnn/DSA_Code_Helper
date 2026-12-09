# 第 6 章 树和二叉树

> **机试编译约定**：学校 OJ 使用 C++17（`g++`）且**禁止使用 `<bits/stdc++.h>`**，本章全部模板均严格按需引入标准头文件。
> **数据结构约定**：二叉链表结点采用 `struct BNode { char data; BNode *left = nullptr, *right = nullptr; BNode(char c) : data(c) {} };`，空树为 `nullptr`。凡是需要在函数内部修改指针本身的操作（如建树、BST 插入、BST 删除、释放子树），指针参数一律使用引用 `Node *&`。

---

## 一、考点清单

| 知识点 ID | 核心考点 | 考频 | 典型题型 |
| :--- | :--- | :---: | :--- |
| `K06-01` | 二叉树存储、性质与建树（带 `#` 先序、先序+中序） | ★★★★★ | 由遍历序列唯一重构二叉树、带空标记先序建树与序列化 |
| `K06-02` | 二叉树递归/非递归遍历与层次遍历应用 | ★★★★★ | 非递归先/中/后序、按层输出、求树高/宽度/叶子数、判完全二叉树 |
| `K06-03` | 二叉排序树（BST）与平衡二叉树（AVL） | ★★★★☆ | BST 查找/插入/删除（双孩子找中序后继）、判 BST、AVL 四种旋转 |
| `K06-04` | 哈夫曼树、WPL 与树/森林转换 | ★★★★★ | 哈夫曼树构造与最小 WPL（含小根堆优化）、孩子兄弟链表与森林互转 |

---

## 二、必背代码模板

### 1. 二叉链表结点与带 `#` 先序建树

> 头文件：`#include <iostream>`、`#include <string>`、`#include <sstream>`

```cpp
#include <iostream>
#include <string>
using namespace std;

struct BNode {
    char data;
    BNode *left = nullptr, *right = nullptr;   // 课件写作 lchild、rchild
    BNode(char c) : data(c) {}
};

// 单遍历序列生成二叉树：先序序列里用 # 补出空子树，例如 AB#D##C##
// pos 用引用在各层递归之间共享当前读到的下标
BNode *buildPre(const string &s, int &pos) {
    if (pos >= (int)s.size()) return nullptr;
    char c = s[pos++];
    if (c == '#') return nullptr;
    BNode *t = new BNode(c);
    t->left = buildPre(s, pos);                // 先建左子树，再建右子树
    t->right = buildPre(s, pos);
    return t;
}

// 整数结点（空格分隔、# 表示空子树）从流中建树
struct Node {
    int val;
    Node *left = nullptr, *right = nullptr;
    Node(int v) : val(v) {}
};

Node *buildStream(istream &in) {
    string tok;
    if (!(in >> tok) || tok == "#") return nullptr;
    Node *t = new Node(stoi(tok));
    t->left = buildStream(in);
    t->right = buildStream(in);
    return t;
}

void destroy(BNode *&t) {                      // 后序释放，并将指针置空
    if (!t) return;
    destroy(t->left);
    destroy(t->right);
    delete t;
    t = nullptr;
}
```

---

### 2. 由先序 + 中序序列重构二叉树

> 头文件：`#include <string>`（或 `#include <vector>`、`#include <unordered_map>`）

```cpp
#include <string>
using namespace std;

// Pre[ps..pe] 和 In[is..ie] 是同一棵子树的先序、中序序列
BNode *creat(const string &Pre, int ps, int pe, const string &In, int is, int ie) {
    if (ps > pe) return nullptr;               // 空序列：空树
    BNode *t = new BNode(Pre[ps]);             // 先序第一个元素必为根
    int i = is;
    while (In[i] != Pre[ps]) i++;              // 在中序里找根的位置 i（大数据可用 unordered_map 加速至 O(1)）
    int L = i - is;                            // 左子树的结点个数
    t->left = creat(Pre, ps + 1, ps + L, In, is, i - 1);
    t->right = creat(Pre, ps + L + 1, pe, In, i + 1, ie);
    return t;
}
```

---

### 3. 非递归先序、中序、后序遍历

> 头文件：`#include <stack>`、`#include <string>`、`#include <utility>`

```cpp
#include <stack>
#include <string>
#include <utility>
using namespace std;

// 非递归先序：根进栈；每次弹出访问，再先压右孩子、后压左孩子（左孩子先出）
string preorderIter(BNode *root) {
    string s;
    if (!root) return s;
    stack<BNode *> st;
    st.push(root);
    while (!st.empty()) {
        BNode *p = st.top();
        st.pop();
        s += p->data;
        if (p->right) st.push(p->right);
        if (p->left) st.push(p->left);
    }
    return s;
}

// 非递归中序：一路向左下进栈；走不动就退栈、访问，再转向右子树
string inorderIter(BNode *root) {
    string s;
    stack<BNode *> S;
    BNode *p = root;
    while (p != nullptr || !S.empty()) {
        while (p != nullptr) {
            S.push(p);
            p = p->left;
        }
        p = S.top();
        S.pop();
        s += p->data;
        p = p->right;
    }
    return s;
}

// 非递归后序（记录上一个访问的结点 prev）：
// 栈顶右子树为空、或刚访问过其右孩子时，说明右子树已走完，可以访问栈顶
string postorderPrev(BNode *root) {
    string s;
    stack<BNode *> st;
    BNode *p = root, *prev = nullptr;
    while (p || !st.empty()) {
        while (p) {
            st.push(p);
            p = p->left;
        }
        BNode *t = st.top();
        if (t->right && t->right != prev) {    // 右子树还没走：先去右子树
            p = t->right;
        } else {
            s += t->data;
            prev = t;
            st.pop();
        }
    }
    return s;
}
```

---

### 4. 层次遍历、求宽度与判断完全二叉树

> 头文件：`#include <algorithm>`、`#include <queue>`、`#include <string>`

```cpp
#include <algorithm>
#include <queue>
#include <string>
using namespace std;

// 基础层次遍历
string levelorder(BNode *t) {
    string s;
    if (t == nullptr) return s;
    queue<BNode *> Q;
    Q.push(t);
    while (!Q.empty()) {
        BNode *p = Q.front();
        Q.pop();
        s += p->data;
        if (p->left) Q.push(p->left);
        if (p->right) Q.push(p->right);
    }
    return s;
}

// 求树宽（结点最多的那一层的结点数）：每层开始前先记录 cnt = q.size()
int width(BNode *root) {
    if (!root) return 0;
    queue<BNode *> q;
    q.push(root);
    int best = 0;
    while (!q.empty()) {
        int cnt = (int)q.size();
        best = max(best, cnt);
        while (cnt--) {
            BNode *p = q.front();
            q.pop();
            if (p->left) q.push(p->left);
            if (p->right) q.push(p->right);
        }
    }
    return best;
}

// 判断是否为完全二叉树：空指针也入队；一旦遇到空指针，之后不得再出现非空结点
bool isComplete(BNode *root) {
    queue<BNode *> q;
    q.push(root);
    bool seenNull = false;
    while (!q.empty()) {
        BNode *p = q.front();
        q.pop();
        if (p == nullptr) {
            seenNull = true;
        } else {
            if (seenNull) return false;
            q.push(p->left);
            q.push(p->right);
        }
    }
    return true;
}
```

---

### 5. 二叉排序树（BST）查找、插入与删除

> 头文件：`#include <iostream>`、`#include <vector>`

```cpp
struct BiNode {
    int data;
    BiNode *lchild = nullptr, *rchild = nullptr;
    BiNode(int x) : data(x) {}
};

// 查找
BiNode *SearchBST(BiNode *root, int k) {
    if (root == nullptr) return nullptr;
    if (root->data == k) return root;
    if (k < root->data) return SearchBST(root->lchild, k);
    return SearchBST(root->rchild, k);
}

// 插入：参数必须为 BiNode *&，空位置才能直接挂上新结点；重复值不插
void insertBST(BiNode *&root, int k) {
    if (root == nullptr) root = new BiNode(k);
    else if (k < root->data) insertBST(root->lchild, k);
    else if (k > root->data) insertBST(root->rchild, k);
}

// 删除：
// ① 叶子：直接删；② 单支：子树顶替；
// ③ 左右子树都有：用右子树最左下结点（中序后继）的值覆盖当前结点，再去右子树删后继
bool deleteBST(BiNode *&t, int k) {
    if (!t) return false;
    if (k < t->data) return deleteBST(t->lchild, k);
    if (k > t->data) return deleteBST(t->rchild, k);
    if (t->lchild && t->rchild) {
        BiNode *s = t->rchild;
        while (s->lchild) s = s->lchild;       // 中序后继
        t->data = s->data;
        return deleteBST(t->rchild, s->data);  // 在右子树中删除后继（必无左孩子）
    }
    BiNode *old = t;
    t = t->lchild ? t->lchild : t->rchild;
    delete old;
    return true;
}
```

---

### 6. 哈夫曼树构造与 WPL

> 头文件：`#include <climits>`、`#include <functional>`、`#include <queue>`、`#include <vector>`

```cpp
#include <climits>
#include <functional>
#include <queue>
#include <vector>
using namespace std;

// 写法 A：课件静态三叉链表（n 个叶子放 T[0..n-1]，n-1 个新结点放 T[n..2n-2]）
struct HNode {
    int weight;
    int parent, lchild, rchild;                // -1 表示没有
};

vector<HNode> createHuffmanTree(const vector<int> &w) {
    int n = (int)w.size(), m = 2 * n - 1;
    vector<HNode> T(m, {0, -1, -1, -1});
    for (int i = 0; i < n; i++) T[i].weight = w[i];
    for (int i = n; i < m; i++) {
        int p1 = -1, p2 = -1, min1 = INT_MAX, min2 = INT_MAX;
        for (int j = 0; j < i; j++) {
            if (T[j].parent != -1) continue;   // 只在尚未合并的根里选
            if (T[j].weight < min1) {
                min2 = min1; p2 = p1;
                min1 = T[j].weight; p1 = j;
            } else if (T[j].weight < min2) {
                min2 = T[j].weight; p2 = j;
            }
        }
        T[p1].parent = T[p2].parent = i;
        T[i].lchild = p1; T[i].rchild = p2;
        T[i].weight = T[p1].weight + T[p2].weight;
    }
    return T;
}

// 写法 B：机试求大 n 最小 WPL（小根堆 O(n log n)，long long 防溢出）
// 性质：WPL 等于所有内部合并结点的权值之和；注意 n = 1 时 WPL = 0
long long huffmanWPL(const vector<long long> &w) {
    if (w.size() <= 1) return 0;
    priority_queue<long long, vector<long long>, greater<long long>> pq(w.begin(), w.end());
    long long ans = 0;
    while (pq.size() > 1) {
        long long a = pq.top(); pq.pop();
        long long b = pq.top(); pq.pop();
        ans += a + b;
        pq.push(a + b);
    }
    return ans;
}
```

---

### 7. AVL 树四种旋转与插入平衡

> 头文件：`#include <algorithm>`

```cpp
#include <algorithm>
using namespace std;

struct AVLNode {
    int key;
    int h = 1;                                 // 叶子高度为 1
    AVLNode *left = nullptr, *right = nullptr;
    AVLNode(int k) : key(k) {}
};

int H(AVLNode *t) { return t ? t->h : 0; }
void update(AVLNode *t) { t->h = max(H(t->left), H(t->right)) + 1; }
int bf(AVLNode *t) { return H(t->left) - H(t->right); }   // 平衡因子 = 左高 - 右高

// 右旋（处理 LL）：先更新下降的 a，再更新上升的 b
AVLNode *rotateRight(AVLNode *a) {
    AVLNode *b = a->left;
    a->left = b->right;
    b->right = a;
    update(a);
    update(b);
    return b;
}

// 左旋（处理 RR）
AVLNode *rotateLeft(AVLNode *a) {
    AVLNode *b = a->right;
    a->right = b->left;
    b->left = a;
    update(a);
    update(b);
    return b;
}

AVLNode *rebalance(AVLNode *t) {
    update(t);
    if (bf(t) > 1) {                           // 左子树高：LL 或 LR
        if (bf(t->left) < 0) t->left = rotateLeft(t->left);   // LR 先左旋左孩子
        return rotateRight(t);
    }
    if (bf(t) < -1) {                          // 右子树高：RR 或 RL
        if (bf(t->right) > 0) t->right = rotateRight(t->right); // RL 先右旋右孩子
        return rotateLeft(t);
    }
    return t;
}

AVLNode *avlInsert(AVLNode *t, int k) {
    if (!t) return new AVLNode(k);
    if (k < t->key) t->left = avlInsert(t->left, k);
    else if (k > t->key) t->right = avlInsert(t->right, k);
    else return t;
    return rebalance(t);
}
```

---

### 8. 树/森林与二叉树相互转换（孩子兄弟链表）

> 头文件：`#include <vector>`

```cpp
#include <vector>
using namespace std;

struct Tree {
    char data;
    vector<Tree *> kids;
};

// 孩子兄弟链表中：left = 第一个孩子，right = 下一个兄弟
BNode *forestToBinary(const vector<Tree *> &forest) {
    BNode *first = nullptr, *prev = nullptr;
    for (Tree *t : forest) {
        BNode *b = new BNode(t->data);
        b->left = forestToBinary(t->kids);     // 孩子们 → 左子树
        if (prev) prev->right = b;             // 兄弟们 → 右链
        else first = b;
        prev = b;
    }
    return first;
}

vector<Tree *> binaryToForest(BNode *b) {
    vector<Tree *> forest;
    for (; b; b = b->right)
        forest.push_back(new Tree{b->data, binaryToForest(b->left)});
    return forest;
}
```

---

## 三、高频易错点清单

1. **改指针本身漏写引用**：建树、BST 插入、BST 删除（尤其是删根结点）和释放子树置空时，参数必须写成 `Node *&`，否则外层指针不会改变。
2. **先序带 `#` 建树 `pos` 未共享**：递归参数 `pos` 必须是引用 `int &pos`（或全局变量），且多组数据时记得清零。
3. **仅凭先序 + 后序不能唯一建树**：必须有中序遍历才能划分左右子树；先序 + 中序划分时左子树长度 `L = i - is`，切勿把中序起始下标 `is` 漏减。
4. **非递归遍历边界**：
   - 非递归中序的外层循环条件是 `p != nullptr || !S.empty()`，不能只写 `!S.empty()`；
   - 非递归先序入栈顺序是**先右后左**；
   - 非递归后序 `prev` 写法中，判断右子树未访问的条件是 `t->right && t->right != prev`。
5. **按层输出时 `q.size()` 动态变化**：每层循环前必须先存 `int cnt = (int)q.size();`，绝不能把 `q.size()` 直接写在 `for` 循环条件里。
6. **叶子判定差异**：二叉树的叶子要求 `left == nullptr && right == nullptr`；孩子兄弟链表表示的普通树，叶子只看 `left == nullptr`（没有孩子，但可以有右兄弟）。
7. **BST 删除后继位置**：左右孩子都有时，用中序后继覆盖 `t->data` 后，必须在**右子树 `t->rchild`** 里递归删除该后继，不能从 `t` 开始删（会把自己删掉）。
8. **判 BST 不能只比父子**：必须保证左子树所有结点 `< root`、右子树所有结点 `> root`，推荐用中序遍历维护 `prev`（初值 `LLONG_MIN`）。
9. **哈夫曼树细节**：静态数组写法只在 `parent == -1` 的结点里选最小两个；大数据 WPL 用小根堆并开 `long long`，注意 `n = 1` 时 WPL 为 `0`、小根堆写全三个模板参数 `priority_queue<long long, vector<long long>, greater<long long>>`。
10. **森林遍历对应关系**：森林的先根遍历对应二叉树的**先序**，森林的后根遍历对应二叉树的**中序**（不是后序！）。
