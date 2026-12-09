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

    vector<vector<int>> mat(n + 1, vector<int>(n + 1, 0));
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0;
        cin >> u >> v;
        mat[u][v] = 1;
        mat[v][u] = 1;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= n; ++j) {
            if (j > 1) {
                cout << ' ';
            }
            cout << mat[i][j];
        }
        cout << '\n';
    }

    for (int i = 1; i <= n; ++i) {
        sort(adj[i].begin(), adj[i].end());
        cout << adj[i].size();
        for (int v : adj[i]) {
            cout << ' ' << v;
        }
        cout << '\n';
    }

    return 0;
}
