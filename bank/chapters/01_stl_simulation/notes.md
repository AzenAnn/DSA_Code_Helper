# 第1章 STL 与大模拟

> 机试允许使用 STL，这是提速防错的最大利器：排序一行 `sort`，计数一行 `m[key]++`，去重一行 `unique`。会用 STL 的代码十几行清晰干净，不会用往往要写上百行还容易出边界 Bug。
>
> **提醒**：所有代码均遵循 C++17 标准且**不使用 `<bits/stdc++.h>`**，每段模板头部均标明所需精确头文件。

---

## 一、考点清单表

| 考点编号 | 考点名称 | 考频 | 核心内容与目标 | 对应练习 |
| :---: | :--- | :---: | :--- | :--- |
| **K01-01** | STL 常用容器、多关键字排序、去重与二分 | 高 | 结构体多关键字排序与 `stable_sort`；`sort + unique + erase` 去重；`lower_bound` / `upper_bound`；`priority_queue` 自定义比较 | `P0101` 学生成绩多关键字排名 |
| **K01-02** | `map` 词频统计、按值排序与字符串解析 | 高 | 文本清洗与分词；`map` 统计词频；倒进 `vector<pair>` 按 value 排序；`map` 遍历删除；`stringstream` / `getline` 按空白与分隔符切分 | `P0102` 英文文本单词频率统计 |
| **K01-03** | 大模拟建模、拆函数技巧与综合容器设计 | 高 | 状态-容器-操作-分发四步法；多容器同步维护；`list` + `unordered_map` 实现 $O(1)$ LRU 缓存 | `P0103` LRU 缓存机制模拟 |

### 1.1 常用容器速查表

选容器先看两点：**要不要有序**、**主要做什么操作**。

| 容器 | 头文件 | 底层结构 | 插入 | 删除 | 查找 | 有序 | 典型用途 |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| `vector` | `<vector>` | 动态数组 | 尾部均摊 $O(1)$ / 中间 $O(n)$ | 尾部 $O(1)$ / 中间 $O(n)$ | 下标 $O(1)$ / 按值 $O(n)$ | 否 | 默认首选、需要下标 |
| `string` | `<string>` | 字符数组 | 同 `vector` | 同 `vector` | 子串 $O(nm)$ | 否 | 字符串处理 |
| `deque` | `<deque>` | 分段数组 | 两端 $O(1)$ / 中间 $O(n)$ | 两端 $O(1)$ | 下标 $O(1)$ | 否 | 两端进出、单调队列 |
| `list` | `<list>` | 双向链表 | 已知迭代器 $O(1)$ | 已知迭代器 $O(1)$ | $O(n)$，无下标 | 否 | 中间频繁插删、`splice`、LRU |
| `stack` | `<stack>` | 适配器 | 栈顶 $O(1)$ | 栈顶 $O(1)$ | 仅看栈顶 | — | 括号匹配、表达式、DFS |
| `queue` | `<queue>` | 适配器 | 队尾 $O(1)$ | 队头 $O(1)$ | 仅看队头队尾 | — | BFS、排队模拟 |
| `priority_queue` | `<queue>` | 二叉堆 | $O(\log n)$ | 堆顶 $O(\log n)$ | 堆顶 $O(1)$ | — | Top K、事件调度、堆优化 Dijkstra |
| `set` / `multiset` | `<set>` | 红黑树 | $O(\log n)$ | $O(\log n)$ | $O(\log n)$ | 是 | 去重排序、前驱后继、动态最值 |
| `map` / `multimap` | `<map>` | 红黑树 | $O(\log n)$ | $O(\log n)$ | $O(\log n)$ | 按 key | 计数、索引、按 key 有序输出 |
| `unordered_set` / `unordered_map` | `<unordered_set>` / `<unordered_map>` | 哈希表 | 平均 $O(1)$ | 平均 $O(1)$ | 平均 $O(1)$ | 否 | 只查不排、大数据快速映射 |

---

## 二、必背代码模板（无万能头）

### 2.1 结构体多关键字排序与 `stable_sort`（1.2.2）

```cpp
// 所需头文件: <algorithm> <iostream> <string> <vector>
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Stu {
    string name;
    int score, age;
};

// 先比第一关键字，不同就直接决定先后；相同再比下一关键字
// 注意：比较函数必须是“严格弱序”，相等时必须返回 false！
bool cmp(const Stu &a, const Stu &b) {
    if (a.score != b.score) return a.score > b.score;  // 分数降序
    if (a.age != b.age) return a.age < b.age;          // 年龄升序
    return a.name < b.name;                            // 姓名升序
}

void sortDemo(vector<Stu> &a) {
    sort(a.begin(), a.end(), cmp);
    // 若题目要求“相等元素保持原输入顺序”，改用 stable_sort：
    // stable_sort(a.begin(), a.end(), [](const Stu &x, const Stu &y) {
    //     return x.score > y.score;
    // });
}
```

### 2.2 去重：`sort + unique + erase`（1.2.3）

```cpp
// 所需头文件: <algorithm> <vector>
#include <algorithm>
#include <vector>
using namespace std;

void dedup(vector<int> &a) {
    sort(a.begin(), a.end());                       // 1. 先排序，相同元素才会相邻
    a.erase(unique(a.begin(), a.end()), a.end());   // 2. unique 返回逻辑新结尾，再 erase 裁掉尾巴
}
```

### 2.3 有序二分：`lower_bound` / `upper_bound`（1.2.4）

```cpp
// 所需头文件: <algorithm> <functional> <iostream> <vector>
#include <algorithm>
#include <functional>
#include <iostream>
#include <vector>
using namespace std;

// a 已升序。换算成下标；找不到时等于 n
void query(const vector<int> &a, int x) {
    int lb = (int)(lower_bound(a.begin(), a.end(), x) - a.begin());  // 第一个 >= x
    int ub = (int)(upper_bound(a.begin(), a.end(), x) - a.begin());  // 第一个 >  x
    bool has = binary_search(a.begin(), a.end(), x);                 // 是否存在
    cout << "cnt=" << (ub - lb) << " has=" << has
         << " last_le=" << (ub - 1) << '\n';                         // 最后一个 <= x（-1 表示无）
}
```

### 2.4 `priority_queue` 大小根堆与自定义比较（1.4.2）

```cpp
// 所需头文件: <functional> <queue> <string> <vector>
#include <functional>
#include <queue>
#include <string>
#include <vector>
using namespace std;

// 方法一：结构体里重载 operator<
// 堆顶是“最大”元素：想让 pri 小的先出，就规定 pri 大的算“更小”（把 < 反着写）
struct Task {
    string name;
    int pri;
    bool operator<(const Task &o) const { return pri > o.pri; }
};

void pqDemo() {
    priority_queue<int> big;                                // 默认大根堆
    priority_queue<int, vector<int>, greater<int>> small;   // 小根堆：三个模板参数缺一不可

    priority_queue<Task> tq;                                // 使用结构体 operator<

    // 方法二：Lambda 比较器。cmp(a, b) 返回 true 表示 a 优先级低于 b（a 后出）
    auto cmp = [](const string &a, const string &b) {
        if (a.size() != b.size()) return a.size() < b.size();  // 长的先出
        return a > b;                                          // 同长则字典序小的先出
    };
    priority_queue<string, vector<string>, decltype(cmp)> sq(cmp);
    (void)big; (void)small; (void)tq; (void)sq;
}
```

### 2.5 `map` 词频统计、按值排序与遍历删除（1.6.2 / 1.6.5 / 1.6.7）

```cpp
// 所需头文件: <algorithm> <cctype> <iostream> <map> <string> <utility> <vector>
#include <algorithm>
#include <cctype>
#include <iostream>
#include <map>
#include <string>
#include <utility>
#include <vector>
using namespace std;

// 1. 词频统计 + 按 value 降序 / key 升序输出 Top K
void topKWords(const map<string, int> &cnt, int k) {
    vector<pair<string, int>> v(cnt.begin(), cnt.end());  // map 只能按 key 排序，按 value 排需转 vector
    using P = pair<string, int>;
    sort(v.begin(), v.end(), [](const P &a, const P &b) {
        if (a.second != b.second) return a.second > b.second;  // 频次降序
        return a.first < b.first;                              // 频次相同按字典序升序
    });
    for (int i = 0; i < k && i < (int)v.size(); i++) {
        cout << v[i].first << ' ' << v[i].second << '\n';
    }
}

// 2. map 遍历时安全删除（防止迭代器失效）
void eraseBelow60(map<string, int> &sc) {
    for (auto it = sc.begin(); it != sc.end(); ) {
        if (it->second < 60) it = sc.erase(it);  // erase 返回下一个有效迭代器
        else ++it;
    }
}
```

### 2.6 `stringstream` 与 `getline` 字符串切分（1.7.1）

```cpp
// 所需头文件: <iostream> <sstream> <string> <vector>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>
using namespace std;

// 按空白切分整数
void splitBySpace(const string &line) {
    stringstream ss(line);
    int x, cnt = 0, sum = 0;
    while (ss >> x) { cnt++; sum += x; }
    cout << cnt << ' ' << sum << '\n';
}

// 按指定分隔符（如逗号）切分字段
vector<string> splitByChar(const string &line, char delim) {
    stringstream ss(line);
    string item;
    vector<string> fields;
    while (getline(ss, item, delim)) {
        fields.push_back(item);
    }
    return fields;
}
```

### 2.7 大模拟拆函数四步法与 LRU 双容器模板（1.8.1 / 1.9.5）

写大模拟的四步框架：
1. **列出状态**：明确题目有哪些实体，各自存什么字段；
2. **给状态选容器**：按什么查？要不要有序？能否重复？
3. **每个操作写一个独立函数**：先按题目规定顺序检查所有失败条件，最后统一修改状态（同一信息存两处时必须同步修改；只读查询不能用 `m[k]` 意外插入）；
4. **`main` 只负责读命令与分发**。

**双容器组合经典模板 — $O(1)$ LRU 缓存（`std::list` + `std::unordered_map`）**：

```cpp
// 所需头文件: <list> <unordered_map> <utility>
#include <list>
#include <unordered_map>
#include <utility>
using namespace std;

// 链表表头最新、表尾最旧；哈希表从 key O(1) 定位到链表迭代器
struct LRU {
    int cap;
    list<pair<int, int>> lst;                                // (key, value)
    unordered_map<int, list<pair<int, int>>::iterator> pos;  // key -> 链表位置

    // 把结点挪到表头：list::splice 只改指针，所有迭代器依然有效！
    void touch(list<pair<int, int>>::iterator it) {
        lst.splice(lst.begin(), lst, it);
    }

    int get(int key) {
        auto f = pos.find(key);
        if (f == pos.end()) return -1;
        touch(f->second);
        return f->second->second;
    }

    void put(int key, int value) {
        auto f = pos.find(key);
        if (f != pos.end()) {                    // 键已存在：更新值并提到表头
            f->second->second = value;
            touch(f->second);
            return;
        }
        if ((int)lst.size() == cap) {            // 容量已满：先删哈希表，再删表尾！
            pos.erase(lst.back().first);
            lst.pop_back();
        }
        lst.push_front({key, value});
        pos[key] = lst.begin();
    }
};
```

---

## 三、易错点清单

1. **`sort` 比较函数写成 `<=` 或 `>=`**：STL 要求严格弱序，相等元素必须返回 `false`，写成 `<=` 在大数据上可能触发段错误（RE）。
2. **`map[k]` 查询副作用**：只想判断 `k` 是否存在却写了 `if (m[k] == 0)`，会偷偷插入一条默认记录，污染 `size()` 与遍历结果。只查不改请用 `m.count(k)` 或 `m.find(k) != m.end()`。
3. **`map` / `set` 遍历删除迭代器失效**：在循环中执行 `m.erase(it)` 后不能再 `++it`，必须写 `it = m.erase(it)`。
4. **`priority_queue` 比较方向与 `sort` 相反**：`priority_queue` 默认大根堆，自定义比较器返回 `true` 代表“优先级更低（后出队）”，不确定时拿 3 个数手测确认。
5. **学号/编号存成 `int` 丢失前导零**：形如 `00123` 的学号必须用 `string` 存储。
6. **`isalpha` / `tolower` 传有符号 `char`**：传负值（如非 ASCII 字符）属于未定义行为，养成写 `isalpha(static_cast<unsigned char>(c))` 的好习惯；`tolower` 返回 `int`，拼接到字符串前强转 `char`。
7. **LRU 淘汰顺序颠倒**：容量满时必须**先 `pos.erase(lst.back().first)`，再 `lst.pop_back()`**；反过来访问已销毁的 `lst.back()` 会发生悬空引用错误。
8. **大模拟取引用漏写 `&`**：写 `auto cs = it->second;` 改的是拷贝，容器里的对象不会变；必须写 `auto &cs = it->second;`。
9. **输出 `vector::size()` 做减法**：`size()` 返回无符号数 `size_t`，容器为空时 `v.size() - 1` 会下溢成极大正数，循环条件中务必转为 `int` 或写成 `i + 1 < v.size()`。
