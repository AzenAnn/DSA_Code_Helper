# P0201 单链表原地反转

- 难度：easy
- 考频：high
- 评测模式：函数模式 (Harness)
- 考点：`K02-02`（单链表三指针原地逆置、空链表与单结点边界）

## 题目描述

给定一个**不带头结点**的单链表的首结点指针 `head`，请你将其**原地反转**，并返回反转后新链表的首结点指针。

单链表结点定义如下：

- **C++**：
  ```cpp
  struct ListNode {
      int val;
      ListNode* next;
      ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
  };
  ```
- **C**：
  ```c
  typedef struct ListNode {
      int val;
      struct ListNode* next;
  } ListNode;
  ```

你需要实现函数：

```cpp
ListNode* reverseList(ListNode* head);
```

> **注意**：本题为函数评测模式，**请勿在提交文件中编写 `main()` 函数**。评测驱动（Harness）会自动完成建表、调用 `reverseList(head)` 并输出反转后的链表序列。

## 测试输入格式（供本地理解样例）

第一行一个非负整数 $n$，表示链表结点个数。

第二行 $n$ 个整数，依次表示链表从表头到表尾的结点值（当 $n = 0$ 时为空链表）。

## 测试输出格式

评测驱动输出反转后的链表结点值，以单个空格分隔；若链表为空，输出 `EMPTY`。

## 样例输入 1

```
5
1 2 3 4 5
```

## 样例输出 1

```
5 4 3 2 1
```

## 样例输入 2

```
0
```

## 样例输出 2

```
EMPTY
```

## 数据范围与提示

- $0 \le n \le 10^5$
- $-10^9 \le \text{val} \le 10^9$
- **原地与栈溢出提示**：请使用三指针迭代法（`pre`、`cur`、`nxt`）实现 $O(n)$ 时间、$O(1)$ 额外空间反转；递归写法在 $n = 10^5$ 时可能发生栈溢出。
- **常见易错点**：
  1. 修改 `cur->next = pre` 之前必须先保存 `nxt = cur->next`，否则会断链；
  2. `pre` 初始必须为 `nullptr`，保证原表头成为新表尾后 `next` 为空（否则会形成自环死循环）；
  3. 注意空链表（`head == nullptr`）和单结点链表边界。
