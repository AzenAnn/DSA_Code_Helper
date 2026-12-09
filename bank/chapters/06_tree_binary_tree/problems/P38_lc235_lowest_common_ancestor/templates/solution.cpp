// @ds-problem: 06_tree_binary_tree/P38_lc235_lowest_common_ancestor
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }
    vector<int> val(n + 1, 0), lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    // TODO: 读入 m 组 (p, q) 查询并输出它们在 BST 中的最近公共祖先权值
    return 0;
}
