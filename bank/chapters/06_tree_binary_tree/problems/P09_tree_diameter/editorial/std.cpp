// @ds-problem: 06_tree_binary_tree/P09_tree_diameter
#include <algorithm>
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
    if (n <= 1) {
        for (int i = 0; i < n; ++i) {
            int l = 0, r = 0;
            cin >> l >> r;
        }
        cout << 0 << '\n';
        return 0;
    }

    vector<int> lc(n + 1), rc(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> lc[i] >> rc[i];
    }

    // BFS 获得父在前、子在后的拓扑序，逆序遍历即等价于自底向上的后序 DP
    vector<int> order;
    order.reserve(n);
    order.push_back(1);
    for (size_t i = 0; i < order.size(); ++i) {
        int u = order[i];
        if (lc[u] != 0) order.push_back(lc[u]);
        if (rc[u] != 0) order.push_back(rc[u]);
    }

    vector<int> h(n + 1, 0);
    int ans = 0;
    for (int i = static_cast<int>(order.size()) - 1; i >= 0; --i) {
        int u = order[i];
        int hl = h[lc[u]];
        int hr = h[rc[u]];
        ans = max(ans, hl + hr);
        h[u] = 1 + max(hl, hr);
    }

    cout << ans << '\n';
    return 0;
}
