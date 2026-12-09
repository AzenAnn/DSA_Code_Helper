# P0111 学籍管理（map 增删改查大模拟） - 题解

## 思路分析

本题需要维护「学生姓名 -> 成绩」的映射关系，并支持插入/修改、查询、删除和求元素总数四种操作，直接使用 `std::map<string, int>`（或 `std::unordered_map<string, int>`）即可：

- **操作 1（插入或修改）**：`mp[name] = score;`。若键不存在会自动插入，若已存在会覆盖更新，之后输出 `OK`。
- **操作 2（查询）**：使用 `auto it = mp.find(name);`。若 `it == mp.end()` 输出 `Not found`，否则输出 `it->second`。
- **操作 3（删除）**：同样先用 `auto it = mp.find(name);` 判断是否存在；若不存在输出 `Not found`，否则调用 `mp.erase(it)` 并输出 `Deleted successfully`。
- **操作 4（总数）**：直接输出 `mp.size()`。

### 经典避坑：`mp[name]` 的副作用
初学者常在操作 2 中写 `if (mp[name])` 或 `if (mp[name] != 0)`，这会引发两个严重 Bug：
1. 如果某个学生的真实成绩就是 `0`，会被误判为 `Not found`；
2. 对不存在的键访问 `mp[name]` 会自动在 `map` 中插入一条 `(name, 0)` 的记录，导致 `mp.size()` 虚增！

因此**查询与判存必须使用 `find()` 或 `count()`**，切勿直接用下标 `[]`。

## 复杂度分析

- **时间复杂度**：使用 `std::map` 时单次操作 $O(|S| \log n)$，总时间复杂度 $O(n |S| \log n)$（$|S| \le 20$ 为姓名长度）；使用 `unordered_map` 均摊 $O(n |S|)$。
- **空间复杂度**：$O(n |S|)$，存储所有仍在籍的学生信息。
