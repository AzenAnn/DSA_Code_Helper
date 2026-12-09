#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }

    vector<int> tv(n);
    for (int i = 0; i < n; ++i) {
        cin >> tv[i];
    }

    const long long INF = (1LL << 60);
    vector<vector<long long>> dist(n, vector<long long>(n, INF));
    for (int i = 0; i < n; ++i) {
        dist[i][i] = 0;
    }

    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0;
        long long w = 0;
        cin >> u >> v >> w;
        if (w < dist[u][v]) {
            dist[u][v] = w;
            dist[v][u] = w;
        }
    }

    int q = 0;
    cin >> q;
    int k = 0;
    for (int qi = 0; qi < q; ++qi) {
        int x = 0, y = 0, t = 0;
        cin >> x >> y >> t;
        while (k < n && tv[k] <= t) {
            for (int i = 0; i < n; ++i) {
                if (dist[i][k] >= INF) {
                    continue;
                }
                for (int j = 0; j < n; ++j) {
                    if (dist[k][j] < INF && dist[i][k] + dist[k][j] < dist[i][j]) {
                        dist[i][j] = dist[i][k] + dist[k][j];
                    }
                }
            }
            ++k;
        }
        if (tv[x] > t || tv[y] > t || dist[x][y] >= INF) {
            cout << -1 << '\n';
        } else {
            cout << dist[x][y] << '\n';
        }
    }
    return 0;
}
