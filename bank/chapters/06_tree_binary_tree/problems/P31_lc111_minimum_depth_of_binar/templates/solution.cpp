// @ds-problem: 06_tree_binary_tree/P31_lc111_minimum_depth_of_binar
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

    // TODO: 计算并输出二叉树的最小深度（注意单边子树陷阱）
    return 0;
}
