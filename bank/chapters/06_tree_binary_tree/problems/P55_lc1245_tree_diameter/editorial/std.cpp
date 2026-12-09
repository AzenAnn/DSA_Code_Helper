#include <iostream>
#include <queue>
#include <utility>
#include <vector>

using namespace std;

pair<int, int> bfs_farthest(int start, const vector<vector<int>>& adj) {
    int n = static_cast<int>(adj.size());
    vector<int> dist(n, -1);
    queue<int> q;
    q.push(start);
    dist[start] = 0;

    int far_node = start;
    int far_dist = 0;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        if (dist[u] > far_dist) {
            far_dist = dist[u];
            far_node = u;
        }
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
    return {far_node, far_dist};
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<vector<int>> adj(n);
    for (int i = 0; i < n - 1; ++i) {
        int u = 0, v = 0;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    pair<int, int> p1 = bfs_farthest(0, adj);
    pair<int, int> p2 = bfs_farthest(p1.first, adj);
    cout << p2.second << '\n';
    return 0;
}
