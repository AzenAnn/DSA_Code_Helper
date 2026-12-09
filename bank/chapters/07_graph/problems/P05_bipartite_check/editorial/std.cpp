// @ds-problem: 07_graph/P05_bipartite_check
#include <iostream>
#include <queue>
#include <vector>

using namespace std;

bool is_bipartite(int n, const vector<vector<int>>& adj) {
    vector<int> color(n + 1, 0);
    queue<int> q;

    for (int s = 1; s <= n; ++s) {
        if (color[s] != 0) {
            continue;
        }
        color[s] = 1;
        q.push(s);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            for (int v : adj[u]) {
                if (color[v] == 0) {
                    color[v] = -color[u];
                    q.push(v);
                } else if (color[v] == color[u]) {
                    return false;
                }
            }
        }
    }
    return true;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) {
        return 0;
    }

    while (T--) {
        int n = 0, m = 0;
        cin >> n >> m;
        vector<vector<int>> adj(n + 1);
        for (int i = 0; i < m; ++i) {
            int u = 0, v = 0;
            cin >> u >> v;
            adj[u].push_back(v);
            adj[v].push_back(u);
        }
        cout << (is_bipartite(n, adj) ? "YES\n" : "NO\n");
    }
    return 0;
}
