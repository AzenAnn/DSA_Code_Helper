# 第4章 字符串

> 本章代码均遵循机试规范：**禁止使用 `<bits/stdc++.h>`**，按需引入 `<iostream>`、`<string>`、`<vector>`、`<algorithm>`、`<cctype>` 等标准头文件。

## 考点清单

| 知识点编号 | 核心考点 | 考察形式与高频题型 | 掌握要求 |
| :--- | :--- | :--- | :--- |
| `K04-01` | 模式匹配（BF 与 KMP） | BF 朴素匹配与比较次数手算、KMP `next`/`nextval` 数组推导、主串不回退的线性匹配及重叠匹配 | 必背 |
| `K04-02` | 字符串常见综合算法 | STL `string::find` 全部匹配、回文判定与中心扩展最长回文子串、高精度竖式加法/乘法 | 必背 |

---

## 必背代码模板

> **手册约定**：串的下标从 **0** 开始，`next[0] = -1`（与课件一致）。`next[j]` 表示 `T[j]` 失配时 `j` 要回退到的位置，即 `T[0..j-1]` 的最长相等真前后缀长度。不同教材的 `next` 整体可能相差 1（1-based 约定 `next[1] = 0`），做题前务必先看清约定。

### 1. BF 朴素匹配（4.2.1）

```cpp
// 需包含: <string>
// 返回 T 在 S 中第一次出现的位置（从 1 数起），没有返回 0
int BF(const string &S, const string &T) {
    int n = (int)S.size(), m = (int)T.size();
    int index = 0, i = 0, j = 0;
    while (n - i >= m - j && j < m) {        // S 剩下的够比，且 T 还没比完
        if (S[i] == T[j]) { i++; j++; }      // 相等：比较下一对
        else { index++; i = index; j = 0; }  // 失配：i 回到下一个起点，j 回到 0
    }
    return j == m ? index + 1 : 0;
}
```

### 2. KMP 的 `next` 数组（4.2.2，0-based，`next[0] = -1`）

```cpp
// 需包含: <string> <vector>
vector<int> getNext(const string &T) {
    int m = (int)T.size(), i = 0, k = -1;
    vector<int> next(m);
    next[0] = -1;
    while (i < m - 1) {
        if (k == -1 || T[i] == T[k]) {   // 匹配：双双前进，T[0..i] 的最长相等前后缀长为 k
            i++;
            k++;
            next[i] = k;
        } else {
            k = next[k];                 // 失配：k 回退，i 不动
        }
    }
    return next;
}
```

### 3. 改进的 `nextval` 数组（4.2.4）

```cpp
// 需包含: <string> <vector>
// 若 T[j] == T[next[j]]，回退过去还是同一个字符，一定继续失配，直接继承 nextval[next[j]]
vector<int> getNextval(const string &T) {
    vector<int> next = getNext(T), nv(T.size());
    nv[0] = -1;
    for (int j = 1; j < (int)T.size(); j++)
        nv[j] = (T[j] == T[next[j]]) ? nv[next[j]] : next[j];
    return nv;
}
```

### 4. KMP 匹配（4.2.3 & 4.2.6）

```cpp
// 需包含: <string> <vector>
// 1) 查找第一次出现的位置（1-based，无匹配返回 0）；主串下标 i 从不回退
int KMP(const string &S, const string &T, const vector<int> &next) {
    int n = (int)S.size(), m = (int)T.size(), i = 0, j = 0;
    while (i < n && j < m) {
        if (S[i] == T[j]) { i++; j++; }
        else {
            j = next[j];
            if (j == -1) { i++; j++; }   // 连 T[0] 都不等：主串后移一位，j 从 0 起
        }
    }
    return j == m ? i - j + 1 : 0;
}

// 2) 查找所有出现位置（0-based，允许重叠）：多算一位 next[m]
vector<int> kmpFindAll(const string &S, const string &T) {
    int n = (int)S.size(), m = (int)T.size();
    vector<int> next(m + 1);
    next[0] = -1;
    for (int i = 0, k = -1; i < m; ) {
        if (k == -1 || T[i] == T[k]) next[++i] = ++k;
        else k = next[k];
    }
    vector<int> pos;
    for (int i = 0, j = 0; i < n; ) {
        if (j == -1 || S[i] == T[j]) { i++; j++; }
        else j = next[j];
        if (j == m) {
            pos.push_back(i - m);        // 0-based 起始下标
            j = next[m];                 // 关键：回退到 next[m] 以支持重叠匹配
        }
    }
    return pos;
}
```

### 5. STL `string::find` 查找全部位置（4.2.6）

```cpp
// 需包含: <string> <vector>
// 不要求 KMP 时可直接用 string::find（最坏 O(nm)），每次从 p + 1 继续找（允许重叠）
vector<int> findAllSTL(const string &S, const string &T) {
    vector<int> pos;
    for (size_t p = S.find(T); p != string::npos; p = S.find(T, p + 1))
        pos.push_back((int)p);           // 0-based；若不允许重叠则改为 p + T.size()
    return pos;
}
```

### 6. 中心扩展法求最长回文子串（4.3.1）

```cpp
// 需包含: <string>
// 回文中心可以是单个字符（奇长度）或两个字符之间（偶长度），共 2n - 1 个中心
string longestPalindrome(const string &s) {
    int n = (int)s.size(), best = 0, start = 0;
    for (int c = 0; c < 2 * n - 1; c++) {
        int l = c / 2, r = l + c % 2;    // c 偶：中心 s[l]；c 奇：中心在 s[l]、s[l+1] 之间
        while (l >= 0 && r < n && s[l] == s[r]) { l--; r++; }
        if (r - l - 1 > best) {          // 停下时回文串为 s[l+1 .. r-1]
            best = r - l - 1;
            start = l + 1;
        }
    }
    return s.substr(start, best);
}
```

### 7. 高精度加法（4.3.6）

```cpp
// 需包含: <algorithm> <string>
string bigAdd(const string &a, const string &b) {
    string res;
    int i = (int)a.size() - 1, j = (int)b.size() - 1, carry = 0;
    while (i >= 0 || j >= 0 || carry) {  // 别漏掉 carry（如 999 + 1）
        int s = carry;
        if (i >= 0) s += a[i--] - '0';
        if (j >= 0) s += b[j--] - '0';
        res += char('0' + s % 10);
        carry = s / 10;
    }
    reverse(res.begin(), res.end());
    return res;
}
```

---

## 易错点清单

1. **混淆 KMP 的 `next` 约定**：本手册及课件采用 0-based、`next[0] = -1`；笔试题若要求 1-based 则为 `next[1] = 0`，等价于 0-based 每一项加 1。
2. **KMP 全部匹配漏掉重叠**：匹配成功后若令 `j = 0`，在 `S = "aaaaa", T = "aa"` 中会漏掉重叠位置 `1, 3`；正确做法是多算一位 `next[m]`，匹配成功后令 `j = next[m]`。
3. **KMP 失配 `j == -1` 时的处理**：当 `j` 退到 `-1`（连 `T[0]` 都失配），必须同时 `i++` 且 `j++`（即主串前进一位，模式串重新从 `0` 开始），否则死循环。
4. **`s.size()` 是无符号类型 `size_t`**：空串时 `s.size() - 1` 会下溢成极大正数，做减法比较前务必先转为 `int`。
5. **`string::find` 返回值比较**：找不到返回 `string::npos`，应直接与 `string::npos` 比较，不要存进 `int` 再和 `-1` 比较；`substr(pos, len)` 的第二个参数是**长度**而非结束下标。
6. **最长回文子串漏掉偶数长度**：只枚举单字符中心会漏掉 `cbbd` 中的 `bb`；扩展结束时回文闭区间是 `[l + 1, r - 1]`，长度是 `r - l - 1`。
7. **高精度加法漏掉最高位进位**：循环条件必须是 `i >= 0 || j >= 0 || carry`，否则 `999 + 1` 会少一位；乘法去前导零时要保证 `0 × 123 = 0` 至少保留一位。
8. **`toupper` / `tolower` 返回 `int`**：直接 `cout << toupper(c)` 会输出 ASCII 整数，需强转为 `char`。
