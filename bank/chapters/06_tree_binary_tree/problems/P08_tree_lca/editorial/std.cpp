// @ds-problem: 06_tree_binary_tree/P08_tree_lca
#include <algorithm>
#include <iostream>
#include <queue>
#include <utility>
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

    constexpr int LOG = 16;  // 2^15 = 32768 > 20000
    vector<vector<int>> up(LOG, vector<int>(n + 1, 0));
    vector<int> depth(n + 1, 0);

    // 使用 BFS 计算深度和父结点，避免长链递归爆栈
    queue<int> que;
    que.push(root);
    up[0][root] = root;
    depth[root] = 0;

    while (!que.empty()) {
        int u = que.front();
        que.pop();
        if (lc[u] != 0) {
            up[0][lc[u]] = u;
            depth[lc[u]] = depth[u] + 1;
            que.push(lc[u]);
        }
        if (rc[u] != 0) {
            up[0][rc[u]] = u;
            depth[rc[u]] = depth[u] + 1;
            que.push(rc[u]);
        }
    }

    for (int k = 1; k < LOG; ++k) {
        for (int u = 1; u <= n; ++u) {
            up[k][u] = up[k - 1][up[k - 1][u]];
        }
    }

    auto lca = [&](int u, int v) -> int {
        if (depth[u] < depth[v]) {
            swap(u, v);
        }
        int diff = depth[u] - depth[v];
        for (int k = 0; k < LOG; ++k) {
            if ((diff >> k) & 1) {
                u = up[k][u];
            }
        }
        if (u == v) {
            return u;
        }
        for (int k = LOG - 1; k >= 0; --k) {
            if (up[k][u] != up[k][v]) {
                u = up[k][u];
                v = up[k][v];
            }
        }
        return up[0][u];
    };

    for (int i = 0; i < q; ++i) {
        int u = 0, v = 0;
        cin >> u >> v;
        cout << lca(u, v) << '\n';
    }
    return 0;
}
