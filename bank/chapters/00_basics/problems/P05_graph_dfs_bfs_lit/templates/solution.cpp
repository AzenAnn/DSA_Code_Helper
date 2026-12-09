// @ds-problem: 00_basics/P05_graph_dfs_bfs_lit
#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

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

    // TODO: 对每个 adj[u] 升序排序（可去重），再从节点 1 出发分别执行 DFS 与 BFS
    (void)adj;

    cout << 1 << '\n' << 1 << '\n';
    return 0;
}
