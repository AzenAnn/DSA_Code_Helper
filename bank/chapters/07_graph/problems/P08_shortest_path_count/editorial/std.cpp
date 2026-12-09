// @ds-problem: 07_graph/P08_shortest_path_count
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
    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    const int MOD = 100003;
    vector<int> dist(n + 1, -1);
    vector<int> cnt(n + 1, 0);
    queue<int> q;

    dist[1] = 0;
    cnt[1] = 1;
    q.push(1);

    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                cnt[v] = cnt[u];
                q.push(v);
            } else if (dist[v] == dist[u] + 1) {
                cnt[v] += cnt[u];
                if (cnt[v] >= MOD) {
                    cnt[v] -= MOD;
                }
            }
        }
    }

    for (int i = 1; i <= n; ++i) {
        if (i > 1) {
            cout << ' ';
        }
        cout << cnt[i];
    }
    cout << '\n';
    return 0;
}
