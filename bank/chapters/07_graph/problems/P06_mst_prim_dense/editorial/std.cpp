// @ds-problem: 07_graph/P06_mst_prim_dense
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

    vector<vector<long long>> g(n, vector<long long>(n, -1));
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            cin >> g[i][j];
        }
    }

    const long long INF = numeric_limits<long long>::max() / 4;
    vector<long long> dist(n, INF);
    vector<bool> vis(n, false);
    dist[0] = 0;

    long long total = 0;
    for (int step = 0; step < n; ++step) {
        int u = -1;
        for (int i = 0; i < n; ++i) {
            if (!vis[i] && (u == -1 || dist[i] < dist[u])) {
                u = i;
            }
        }
        if (u == -1 || dist[u] == INF) {
            cout << -1 << '\n';
            return 0;
        }
        vis[u] = true;
        total += dist[u];
        for (int v = 0; v < n; ++v) {
            if (!vis[v] && g[u][v] != -1 && g[u][v] < dist[v]) {
                dist[v] = g[u][v];
            }
        }
    }

    cout << total << '\n';
    return 0;
}
