// @ds-problem: 00_basics/P05_graph_dfs_bfs_lit
#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

static void printOrder(const vector<int>& order) {
    for (size_t i = 0; i < order.size(); ++i) {
        if (i > 0) cout << ' ';
        cout << order[i];
    }
    cout << '\n';
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) return 0;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0;
        cin >> u >> v;
        adj[u].push_back(v);
    }

    for (int u = 1; u <= n; ++u) {
        sort(adj[u].begin(), adj[u].end());
        adj[u].erase(unique(adj[u].begin(), adj[u].end()), adj[u].end());
    }

    // 迭代 DFS（与递归前序 DFS 访问顺序完全一致，避免长链爆栈）
    vector<char> vis(n + 1, 0);
    vector<int> dfs_order;
    dfs_order.reserve(static_cast<size_t>(n));
    vector<int> stk;
    stk.push_back(1);
    while (!stk.empty()) {
        int u = stk.back();
        stk.pop_back();
        if (vis[u]) continue;
        vis[u] = 1;
        dfs_order.push_back(u);
        for (auto it = adj[u].rbegin(); it != adj[u].rend(); ++it) {
            if (!vis[*it]) {
                stk.push_back(*it);
            }
        }
    }

    // BFS
    fill(vis.begin(), vis.end(), 0);
    vector<int> bfs_order;
    bfs_order.reserve(static_cast<size_t>(n));
    queue<int> q;
    vis[1] = 1;
    q.push(1);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        bfs_order.push_back(u);
        for (int v : adj[u]) {
            if (!vis[v]) {
                vis[v] = 1;
                q.push(v);
            }
        }
    }

    printOrder(dfs_order);
    printOrder(bfs_order);
    return 0;
}
