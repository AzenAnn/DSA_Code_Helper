// @ds-problem: 07_graph/P07_floyd_all_pairs
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    long long threshold = 0;
    if (!(cin >> n >> m >> threshold)) {
        return 0;
    }

    const long long INF = 1000000000000000000LL;
    vector<vector<long long>> dist(n + 1, vector<long long>(n + 1, INF));
    for (int i = 1; i <= n; ++i) {
        dist[i][i] = 0;
    }

    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0;
        long long w = 0;
        cin >> u >> v >> w;
        if (u != v && w < dist[u][v]) {
            dist[u][v] = w;
            dist[v][u] = w;
        }
    }

    for (int k = 1; k <= n; ++k) {
        for (int i = 1; i <= n; ++i) {
            if (dist[i][k] == INF) {
                continue;
            }
            for (int j = 1; j <= n; ++j) {
                if (dist[k][j] == INF) {
                    continue;
                }
                long long cand = dist[i][k] + dist[k][j];
                if (cand < dist[i][j]) {
                    dist[i][j] = cand;
                }
            }
        }
    }

    int best_city = 1;
    int best_cnt = n + 1;
    for (int i = 1; i <= n; ++i) {
        int cnt = 0;
        for (int j = 1; j <= n; ++j) {
            if (i != j && dist[i][j] <= threshold) {
                ++cnt;
            }
        }
        if (cnt <= best_cnt) {
            best_cnt = cnt;
            best_city = i;
        }
    }

    cout << best_city << ' ' << best_cnt << '\n';
    return 0;
}
