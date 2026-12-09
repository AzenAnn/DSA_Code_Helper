// @ds-problem: 06_tree_binary_tree/P30_lc104_maximum_depth_of_binar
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

    // TODO: 计算并输出二叉树的最大深度（n == 0 时输出 0）
    return 0;
}
