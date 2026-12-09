// @ds-problem: 04_string/P17_luogu_p3370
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

    // TODO: 使用字符串哈希统计不同字符串的个数
    cout << 0 << '\n';
    return 0;
}
