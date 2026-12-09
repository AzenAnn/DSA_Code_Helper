# P0313 三合一共享栈 - 题解

## 思路分析

用单个长度 `3 * stackSize` 的一维数组 `data` 等分为三段，分别存储 `0`、`1`、`2` 号栈：
- 第 `s` 号栈对应的数组区间为 `[s * stackSize, (s + 1) * stackSize)`；
- 额外维护长度为 3 的计数数组 `sz[3]`，记录每个栈当前的元素个数（初始全为 0）：
  - `push(s, v)`：若 `sz[s] < cap`，写入 `data[s * cap + sz[s]] = v` 并令 `sz[s]++`；
  - `pop(s)`：若 `sz[s] == 0` 返回 `-1`，否则先 `sz[s]--` 再返回 `data[s * cap + sz[s]]`；
  - `peek(s)`：若 `sz[s] == 0` 返回 `-1`，否则返回 `data[s * cap + sz[s] - 1]`；
  - `isEmpty(s)`：返回 `sz[s] == 0`。

## 复杂度分析

- 时间复杂度：每次 `push` / `pop` / `peek` / `isEmpty` 均为 $O(1)$，总时间复杂度 $O(q)$。
- 空间复杂度：$O(\text{stackSize})$。

## 常见易错点

- `stackSize = 0` 时数组长度为 0，因为 `sz[s] < cap` 恒为假、不会解引用数组，实现时应避免无条件访问 `data[0]`；
- 满栈时直接忽略 `push`，不可写入越界导致破坏相邻栈的数据。
