// @ds-problem: 06_tree_binary_tree/P06_zigzag_level_order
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
    if (n == 0) {
        cout << "EMPTY\n";
        return 0;
    }

    vector<int> val(n + 1), lc(n + 1), rc(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    queue<int> q;
    q.push(1);
    bool leftToRight = true;

    while (!q.empty()) {
        int sz = static_cast<int>(q.size());
        vector<int> level(sz);
        for (int i = 0; i < sz; ++i) {
            int u = q.front();
            q.pop();
            int pos = leftToRight ? i : (sz - 1 - i);
            level[pos] = val[u];
            if (lc[u] != 0) q.push(lc[u]);
            if (rc[u] != 0) q.push(rc[u]);
        }
        for (int i = 0; i < sz; ++i) {
            if (i > 0) cout << ' ';
            cout << level[i];
        }
        cout << '\n';
        leftToRight = !leftToRight;
    }
    return 0;
}
