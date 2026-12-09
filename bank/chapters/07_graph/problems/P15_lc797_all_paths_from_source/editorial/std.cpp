#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

void dfs(int u, int target, const vector<vector<int>>& adj,
         vector<int>& path, vector<vector<int>>& ans) {
    if (u == target) {
        ans.push_back(path);
        return;
    }
    for (int v : adj[u]) {
        path.push_back(v);
        dfs(v, target, adj, path, ans);
        path.pop_back();
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }

    vector<vector<int>> adj(n);
    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0;
        cin >> u >> v;
        adj[u].push_back(v);
    }
    for (int i = 0; i < n; ++i) {
        sort(adj[i].begin(), adj[i].end());
    }

    vector<int> path = {0};
    vector<vector<int>> ans;
    dfs(0, n - 1, adj, path, ans);

    cout << ans.size() << '\n';
    for (const auto& p : ans) {
        for (int i = 0; i < static_cast<int>(p.size()); ++i) {
            if (i > 0) {
                cout << ' ';
            }
            cout << p[i];
        }
        cout << '\n';
    }
    return 0;
}
