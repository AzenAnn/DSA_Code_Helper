// @ds-problem: 06_tree_binary_tree/P48_luogu_p1040
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<long long> d(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> d[i];
    }

    // TODO: 区间 DP 求最高加分及字典序最小的先序遍历
    return 0;
}
