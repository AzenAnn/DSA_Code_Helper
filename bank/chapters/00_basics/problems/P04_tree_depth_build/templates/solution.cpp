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

    // TODO: 使用迭代 BFS 或迭代 DFS 从根节点 1 出发求最大深度与叶子节点数
    int max_depth = 0;
    int leaf_count = 0;
    (void)lc;
    (void)rc;

    cout << max_depth << ' ' << leaf_count << '\n';
    return 0;
}
