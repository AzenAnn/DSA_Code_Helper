#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }

    vector<vector<int>> children(n + 1);
    vector<int> parent(n + 1, 0);
    for (int i = 0; i < n - 1; ++i) {
        int u = 0, v = 0;
        cin >> u >> v;
        children[u].push_back(v);
        parent[v] = u;
    }
    int x = 1, y = 1;
    cin >> x >> y;

    vector<int> depth(n + 1, 0);
    vector<int> level_cnt(n + 1, 0);
    queue<int> q;
    depth[1] = 1;
    q.push(1);

    int max_depth = 1;
    int max_width = 1;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        int d = depth[u];
        ++level_cnt[d];
        max_depth = max(max_depth, d);
        max_width = max(max_width, level_cnt[d]);
        for (int v : children[u]) {
            depth[v] = d + 1;
            q.push(v);
        }
    }

    // Find LCA(x, y) using parent pointers (tri-linked representation)
    vector<bool> anc(n + 1, false);
    for (int cur = x; cur != 0; cur = parent[cur]) {
        anc[cur] = true;
    }
    int lca = y;
    while (lca != 0 && !anc[lca]) {
        lca = parent[lca];
    }

    int up_steps = depth[x] - depth[lca];
    int down_steps = depth[y] - depth[lca];
    int dist = up_steps * 2 + down_steps;

    cout << max_depth << '\n' << max_width << '\n' << dist << '\n';
    return 0;
}
