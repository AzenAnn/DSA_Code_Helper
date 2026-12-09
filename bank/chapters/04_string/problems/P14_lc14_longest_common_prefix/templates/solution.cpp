// @ds-problem: 04_string/P14_lc14_longest_common_prefix
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<string> strs(n);
    for (int i = 0; i < n; ++i) {
        cin >> strs[i];
    }

    // TODO: 求 strs 的最长公共前缀；若为空则输出 -1
    cout << "-1\n";
    return 0;
}
