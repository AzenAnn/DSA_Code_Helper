// @ds-problem: 09_search/P07_longest_consecutive_hash
#include <algorithm>
#include <iostream>
#include <unordered_set>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<long long> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    // TODO: 使用哈希集合 O(n) 求出最长连续整数序列长度并输出（注意 n == 0 输出 0）
    (void)a;
    cout << 0 << '\n';
    return 0;
}
