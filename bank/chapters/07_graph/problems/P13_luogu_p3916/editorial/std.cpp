#include <iostream>
#include <queue>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }

    vector<vector<int>> rev(n + 1);
    for (int i = 0; i < m; ++i) {
        int u = 0, v = 0;
        cin >> u >> v;
        rev[v].push_back(u);
    }

    vector<int> ans(n + 1, 0);
    queue<int> q;
    for (int s = n; s >= 1; --s) {
        if (ans[s] != 0) {
            continue;
        }
        ans[s] = s;
        q.push(s);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            for (int prev : rev[u]) {
                if (ans[prev] == 0) {
                    ans[prev] = s;
                    q.push(prev);
                }
            }
        }
    }

    for (int i = 1; i <= n; ++i) {
        if (i > 1) {
            cout << ' ';
        }
        cout << ans[i];
    }
    cout << '\n';
    return 0;
}
