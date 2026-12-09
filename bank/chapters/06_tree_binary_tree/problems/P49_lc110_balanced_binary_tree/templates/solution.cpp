// @ds-problem: 06_tree_binary_tree/P49_lc110_balanced_binary_tree
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> val(n + 1), lc(n + 1), rc(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    // TODO: 自底向上 O(n) 判断是否为高度平衡二叉树，输出 YES 或 NO
    return 0;
}
