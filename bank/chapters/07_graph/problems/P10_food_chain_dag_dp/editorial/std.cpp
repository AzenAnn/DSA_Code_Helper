// @ds-problem: 07_graph/P10_food_chain_dag_dp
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

    vector<vector<int>> adj(n + 1);
    vector<int> indeg(n + 1, 0);
    vector<int> outdeg(n + 1, 0);
    for (int i = 0; i < m; ++i) {
        int a = 0, b = 0;
        cin >> a >> b;
        adj[a].push_back(b);
        ++outdeg[a];
        ++indeg[b];
    }

    const int MOD = 80112002;
    vector<int> dp(n + 1, 0);
    queue<int> q;
    for (int i = 1; i <= n; ++i) {
        if (indeg[i] == 0) {
            dp[i] = 1;
            q.push(i);
        }
    }

    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            dp[v] += dp[u];
            if (dp[v] >= MOD) {
                dp[v] -= MOD;
            }
            if (--indeg[v] == 0) {
                q.push(v);
            }
        }
    }

    int ans = 0;
    for (int i = 1; i <= n; ++i) {
        if (outdeg[i] == 0) {
            ans += dp[i];
            if (ans >= MOD) {
                ans -= MOD;
            }
        }
    }

    cout << ans << '\n';
    return 0;
}
