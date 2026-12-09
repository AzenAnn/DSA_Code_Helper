#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }

    vector<vector<pair<int, int>>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0, w = 0;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
        adj[v].push_back({u, w});
    }

    using P = pair<int, int>;
    priority_queue<P, vector<P>, greater<P>> pq;
    vector<char> vis(n + 1, 0);
    pq.push({0, 1});

    long long total = 0;
    int cnt = 0;
    while (!pq.empty() && cnt < n) {
        auto [w, u] = pq.top();
        pq.pop();
        if (vis[u]) {
            continue;
        }
        vis[u] = 1;
        total += w;
        ++cnt;
        for (const auto& [v, ew] : adj[u]) {
            if (!vis[v]) {
                pq.push({ew, v});
            }
        }
    }

    if (cnt == n) {
        cout << total << '\n';
    } else {
        cout << "orz\n";
    }
    return 0;
}
