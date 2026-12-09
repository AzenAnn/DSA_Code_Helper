#include <algorithm>
#include <iostream>
#include <limits>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }

    vector<long long> w(n + 1, 0);
    vector<vector<int>> adj(n + 1);
    long long total_w = 0;

    for (int i = 1; i <= n; ++i) {
        int u = 0, v = 0;
        cin >> w[i] >> u >> v;
        total_w += w[i];
        if (u != 0) {
            adj[i].push_back(u);
            adj[u].push_back(i);
        }
        if (v != 0) {
            adj[i].push_back(v);
            adj[v].push_back(i);
        }
    }

    // Rerooting DP with iterative BFS order (1 as arbitrary root)
    vector<int> parent(n + 1, 0);
    vector<int> depth(n + 1, 0);
    vector<int> order;
    order.reserve(n);
    order.push_back(1);
    parent[1] = -1;

    for (int idx = 0; idx < static_cast<int>(order.size()); ++idx) {
        int u = order[idx];
        for (int v : adj[u]) {
            if (v == parent[u]) {
                continue;
            }
            parent[v] = u;
            depth[v] = depth[u] + 1;
            order.push_back(v);
        }
    }

    vector<long long> sub_w(n + 1, 0);
    long long root_cost = 0;
    for (int i = n - 1; i >= 0; --i) {
        int u = order[i];
        sub_w[u] = w[u];
        root_cost += w[u] * depth[u];
        for (int v : adj[u]) {
            if (v != parent[u]) {
                sub_w[u] += sub_w[v];
            }
        }
    }

    vector<long long> dp(n + 1, 0);
    dp[1] = root_cost;
    long long ans = root_cost;

    for (int i = 1; i < n; ++i) {
        int u = order[i];
        int p = parent[u];
        dp[u] = dp[p] + (total_w - sub_w[u]) - sub_w[u];
        ans = min(ans, dp[u]);
    }

    cout << ans << '\n';
    return 0;
}
