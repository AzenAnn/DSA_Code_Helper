// @ds-problem: 01_stl_simulation/P58_lc692_top_k_frequent_words
#include <algorithm>
#include <iostream>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) return 0;
    vector<string> words(n);
    for (int i = 0; i < n; i++) cin >> words[i];

    // TODO: 统计词频并输出前 k 个高频单词（频次降序，字典序升序）
    (void)k;
    return 0;
}
