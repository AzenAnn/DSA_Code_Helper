#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) {
        return 0;
    }

    while (T--) {
        int n = 0, m = 0;
        cin >> n >> m;
        vector<vector<int>> adj(n + 1);
        for (int i = 0; i < m; ++i) {
            int u = 0, v = 0;
            cin >> u >> v;
            adj[u].push_back(v);
        }
        for (int i = 1; i <= n; ++i) {
            sort(adj[i].begin(), adj[i].end());
            for (int j = 0; j < static_cast<int>(adj[i].size()); ++j) {
                if (j > 0) {
                    cout << ' ';
                }
                cout << adj[i][j];
            }
            cout << '\n';
        }
    }
    return 0;
}
