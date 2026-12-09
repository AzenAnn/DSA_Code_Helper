// @ds-problem: 04_string/P03_reverse_words
#include <algorithm>
#include <iostream>
#include <string>
using namespace std;

static string reverseWordsInPlace(string s) {
    if (!s.empty() && s.back() == '\r') {
        s.pop_back();
    }
    // 1. 双指针压缩多余空格，只保留单词间单个空格
    int n = static_cast<int>(s.size());
    int slow = 0;
    for (int fast = 0; fast < n; ++fast) {
        if (s[fast] != ' ') {
            if (slow != 0) {
                s[slow++] = ' ';
            }
            while (fast < n && s[fast] != ' ') {
                s[slow++] = s[fast++];
            }
        }
    }
    if (slow == 0) {
        return "EMPTY";
    }
    s.resize(static_cast<size_t>(slow));

    // 2. 整体反转
    reverse(s.begin(), s.end());

    // 3. 逐个单词局部反转
    int start = 0;
    for (int i = 0; i <= slow; ++i) {
        if (i == slow || s[i] == ' ') {
            reverse(s.begin() + start, s.begin() + i);
            start = i + 1;
        }
    }
    return s;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) return 0;
    string dummy;
    getline(cin, dummy);

    for (int i = 0; i < T; ++i) {
        string line;
        getline(cin, line);
        cout << reverseWordsInPlace(line) << '\n';
    }
    return 0;
}
