// @ds-problem: 00_basics/P04_tree_depth_build
#include <algorithm>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> lc[i] >> rc[i];
    }

    int max_depth = 0;
    int leaf_count = 0;
    queue<pair<int, int>> q;
    q.push({1, 1});

    while (!q.empty()) {
        auto [u, d] = q.front();
        q.pop();
        if (d > max_depth) {
            max_depth = d;
        }
        if (lc[u] == 0 && rc[u] == 0) {
            ++leaf_count;
        } else {
            if (lc[u] != 0) q.push({lc[u], d + 1});
            if (rc[u] != 0) q.push({rc[u], d + 1});
        }
    }

    cout << max_depth << ' ' << leaf_count << '\n';
    return 0;
}
