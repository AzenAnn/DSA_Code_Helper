# P0102 英文文本单词频率统计 - 题解

## 思路分析

1. **按非字母字符切分与大小写统一**
   不能简单用 `cin >> w` 再删标点，因为像 `high-speed` 或 `a1b2` 这类内部含分隔符的字符串需要拆成多个单词。
   正确做法是逐行读入（`while (getline(cin, line))`），逐字符扫描：
   - 若 `isalpha(static_cast<unsigned char>(c))` 为真，将其转为小写后追加到当前单词缓冲区 `cur`；
   - 否则若 `cur` 非空，说明一个单词结束，执行 `freq[cur]++` 并清空 `cur`；
   - 每行扫描结束后（防止行末单词紧接换行或文件尾），再次检查若 `cur` 非空则计入 `freq`。
2. **按 value 排序取 Top K**
   `std::map` 仅支持按 key（单词）排序，不能直接调用 `std::sort`。因此将 `freq` 中的所有键值对拷贝进 `vector<pair<string, int>>`，按 `a.second > b.second`（频次降序）、`a.first < b.first`（字典序升序）排序，最后输出前 `min(k, items.size())` 项。
3. **特判空文本**
   若 `freq.empty()`，按要求输出 `EMPTY`。

## 复杂度分析

- **时间复杂度**：$O(L \log M + M \log M)$，其中 $L$ 为输入总字符数，$M$ 为不同单词个数（使用 `unordered_map` 计数可优化到 $O(L + M \log M)$）。
- **空间复杂度**：$O(M \cdot \bar{l})$，用于存储所有不同单词及其频次。
