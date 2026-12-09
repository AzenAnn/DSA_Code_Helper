#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> val(n + 1, 0), lc(n + 1, -1), rc(n + 1, -1);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i];
    }
    for (int i = 1; i <= n; ++i) {
        cin >> lc[i] >> rc[i];
    }

    // Compute subtree sizes iteratively via reverse BFS order
    vector<int> order;
    order.reserve(n);
    order.push_back(1);
    for (size_t idx = 0; idx < order.size(); ++idx) {
        int u = order[idx];
        if (lc[u] != -1) order.push_back(lc[u]);
        if (rc[u] != -1) order.push_back(rc[u]);
    }
    vector<int> sz(n + 1, 1);
    for (int idx = static_cast<int>(order.size()) - 1; idx >= 0; --idx) {
        int u = order[idx];
        int s = 1;
        if (lc[u] != -1) s += sz[lc[u]];
        if (rc[u] != -1) s += sz[rc[u]];
        sz[u] = s;
    }

    vector<pair<int, int>> st;
    auto is_mirror = [&](int a, int b) -> bool {
        st.clear();
        st.push_back({a, b});
        while (!st.empty()) {
            auto [x, y] = st.back();
            st.pop_back();
            if (x == -1 && y == -1) continue;
            if (x == -1 || y == -1) return false;
            if (val[x] != val[y] || sz[x] != sz[y]) return false;
            st.push_back({lc[x], rc[y]});
            st.push_back({rc[x], lc[y]});
        }
        return true;
    };

    int ans = 1;
    for (int u : order) {
        if (sz[u] <= ans) continue;
        if (is_mirror(lc[u], rc[u])) {
            ans = sz[u];
        }
    }

    cout << ans << '\n';
    return 0;
}
