// @ds-problem: 06_tree_binary_tree/P08_tree_lca
#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, q = 0;
    if (!(cin >> n >> q)) {
        return 0;
    }
    int root = 1;
    cin >> root;

    vector<int> lc(n + 1), rc(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> lc[i] >> rc[i];
    }

    // TODO: 预处理倍增祖先表，并回答 q 组 LCA 询问
    for (int i = 0; i < q; ++i) {
        int u = 0, v = 0;
        cin >> u >> v;
    }
    return 0;
}
