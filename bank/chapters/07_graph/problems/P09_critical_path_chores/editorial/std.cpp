// @ds-problem: 07_graph/P09_critical_path_chores
#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }

    vector<long long> t(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> t[i];
    }

    vector<vector<int>> adj(n + 1);
    vector<int> indeg(n + 1, 0);
    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0;
        cin >> u >> v;
        adj[u].push_back(v);
        ++indeg[v];
    }

    vector<long long> dp(n + 1, 0);
    queue<int> q;
    for (int i = 1; i <= n; ++i) {
        if (indeg[i] == 0) {
            dp[i] = t[i];
            q.push(i);
        }
    }

    long long ans = 0;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        ans = max(ans, dp[u]);
        for (int v : adj[u]) {
            dp[v] = max(dp[v], dp[u] + t[v]);
            if (--indeg[v] == 0) {
                q.push(v);
            }
        }
    }

    cout << ans << '\n';
    return 0;
}
