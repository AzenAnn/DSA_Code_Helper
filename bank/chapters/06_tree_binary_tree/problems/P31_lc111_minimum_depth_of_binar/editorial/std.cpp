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
    vector<int> lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> lc[i] >> rc[i];
    }

    if (n == 0) {
        cout << 0 << '\n';
        return 0;
    }

    queue<int> q;
    q.push(1);
    int depth = 0;
    while (!q.empty()) {
        int sz = static_cast<int>(q.size());
        ++depth;
        for (int i = 0; i < sz; ++i) {
            int u = q.front();
            q.pop();
            if (lc[u] == 0 && rc[u] == 0) {
                cout << depth << '\n';
                return 0;
            }
            if (lc[u] != 0) q.push(lc[u]);
            if (rc[u] != 0) q.push(rc[u]);
        }
    }
    cout << depth << '\n';
    return 0;
}
