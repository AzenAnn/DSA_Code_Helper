// @ds-problem: 06_tree_binary_tree/P39_lc1110_delete_nodes_and_retur
#include <algorithm>
#include <iostream>
#include <stack>
#include <unordered_set>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) {
        return 0;
    }
    vector<int> val(n + 1, 0), lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }
    unordered_set<int> del;
    del.reserve(static_cast<size_t>(k) * 2 + 1);
    for (int i = 0; i < k; ++i) {
        int x = 0;
        cin >> x;
        del.insert(x);
    }

    // TODO: 删点成林，按各树根权值升序输出每棵树的先序遍历（空森林输出 EMPTY）
    return 0;
}
