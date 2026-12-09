// @ds-problem: 07_graph/P03_dijkstra_shortest
#include <climits>
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0, s = 0;
    if (!(cin >> n >> m >> s)) {
        return 0;
    }

    vector<vector<pair<int, int>>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0, w = 0;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
    }

    const long long INF = LLONG_MAX;
    vector<long long> dist(n + 1, INF);
    vector<bool> done(n + 1, false);
    using P = pair<long long, int>;
    priority_queue<P, vector<P>, greater<P>> pq;

    dist[s] = 0;
    pq.push({0, s});
    while (!pq.empty()) {
        auto [du, u] = pq.top();
        pq.pop();
        if (done[u]) {
            continue;
        }
        done[u] = true;
        for (const auto& edge : adj[u]) {
            int v = edge.first;
            int w = edge.second;
            if (du + w < dist[v]) {
                dist[v] = du + w;
                pq.push({dist[v], v});
            }
        }
    }

    for (int i = 1; i <= n; ++i) {
        if (i > 1) cout << ' ';
        if (dist[i] == INF) {
            cout << -1;
        } else {
            cout << dist[i];
        }
    }
    cout << '\n';

    return 0;
}
