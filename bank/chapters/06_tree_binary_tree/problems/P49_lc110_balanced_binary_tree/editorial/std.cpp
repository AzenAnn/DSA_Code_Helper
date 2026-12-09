#include <algorithm>
#include <cstdlib>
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

    vector<int> lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        int v = 0;
        cin >> v >> lc[i] >> rc[i];
    }

    if (n == 0) {
        cout << "YES\n";
        return 0;
    }

    // Generate topological (BFS/DFS) order, then process in reverse (bottom-up postorder)
    vector<int> order;
    order.reserve(static_cast<size_t>(n));
    order.push_back(1);
    for (size_t i = 0; i < order.size(); ++i) {
        int u = order[i];
        if (lc[u] != 0) order.push_back(lc[u]);
        if (rc[u] != 0) order.push_back(rc[u]);
    }

    vector<int> height(n + 1, 0);
    bool balanced = true;
    for (int i = static_cast<int>(order.size()) - 1; i >= 0; --i) {
        int u = order[i];
        int hl = height[lc[u]];
        int hr = height[rc[u]];
        if (abs(hl - hr) > 1) {
            balanced = false;
            break;
        }
        height[u] = max(hl, hr) + 1;
    }

    cout << (balanced ? "YES\n" : "NO\n");
    return 0;
}
