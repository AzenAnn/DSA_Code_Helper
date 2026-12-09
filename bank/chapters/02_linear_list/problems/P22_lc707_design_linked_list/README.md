# P0222 设计链表

- 难度：medium
- 考频：high
- 评测模式：标准输入输出 (stdio)
- 考点：`K02-02`、`K02-03`（链表头插/尾插建表、按位查找/插入/删除、哨兵头尾结点）
- 原题链接：[力扣 707. 设计链表](https://leetcode.cn/problems/design-linked-list/)

## 题目描述

请你设计并实现一个下标从 $0$ 开始的链表（可以选择单链表或双向链表），初始为空表，支持以下 5 种操作：

1. `get index`：获取链表中第 `index` 个结点的值。如果下标无效（即 `index < 0` 或 `index >= size`），则输出 `-1`。
2. `addAtHead val`：将一个值为 `val` 的结点插入到链表中第一个元素之前。插入后，新结点将成为链表的第一个结点。
3. `addAtTail val`：将一个值为 `val` 的结点追加到链表中作为链表的最后一个元素。
4. `addAtIndex index val`：将一个值为 `val` 的结点插入到链表中下标为 `index` 的结点之前。
   - 如果 `index` 等于链表的当前长度 `size`，则该结点会被追加到链表的末尾；
   - 如果 `index > size`，则不执行插入；
   - 如果 `index < 0`，则在链表头部插入该结点。
5. `deleteAtIndex index`：如果下标有效（`0 <= index < size`），则删除链表中下标为 `index` 的结点；否则不执行任何操作。

给定 $q$ 次操作，请你依次执行并在每次遇到 `get` 操作时输出对应结果。

## 输入格式

第一行包含一个正整数 $q$，表示操作次数。

接下来 $q$ 行，每行描述一次操作，格式为以下五种之一：
- `get index`
- `addAtHead val`
- `addAtTail val`
- `addAtIndex index val`
- `deleteAtIndex index`

## 输出格式

对于输入中的每一次 `get` 操作，按出现顺序输出一行一个整数表示查询结果（下标非法时输出 `-1`）。

## 样例输入 1

```
7
addAtHead 1
addAtTail 3
addAtIndex 1 2
get 1
deleteAtIndex 1
get 1
get 5
```

## 样例输出 1

```
2
3
-1
```

## 样例输入 2

```
8
get 0
addAtIndex -3 10
addAtIndex 2 20
addAtIndex 1 30
get 0
get 1
deleteAtIndex 0
get 0
```

## 样例输出 2

```
-1
10
30
30
```

## 数据范围与提示

- $1 \le q \le 5000$，保证至少包含 1 次 `get` 操作
- $-10^9 \le \text{val} \le 10^9$
- $-10^5 \le \text{index} \le 10^5$
- **实现提示**：
  1. 维护哨兵头结点 `head`（以及双向链表哨兵尾结点 `tail`）和当前表长 `size`，可以把空表、头插、尾插、删头、删尾全部统一处理，大幅减少指针特判；
  2. 特别留意 `addAtIndex` 对 `index < 0`（视为头插）、`index == size`（视为尾插）与 `index > size`（忽略）的边界规则。
