// @ds-problem: 06_tree_binary_tree/P09_tree_diameter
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

    vector<int> lc(n + 1), rc(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> lc[i] >> rc[i];
    }

    // TODO: 计算并输出二叉树的直径（最长路径边数）
    return 0;
}
