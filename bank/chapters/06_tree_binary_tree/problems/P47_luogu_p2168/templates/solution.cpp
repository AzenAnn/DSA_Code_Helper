// @ds-problem: 06_tree_binary_tree/P47_luogu_p2168
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    int k = 0;
    if (!(cin >> n >> k)) {
        return 0;
    }
    vector<long long> w(n);
    for (int i = 0; i < n; ++i) {
        cin >> w[i];
    }

    // TODO: 构造 k 叉哈夫曼树，输出最小 WPL 及最小化的最大编码长度
    return 0;
}
