// @ds-problem: 06_tree_binary_tree/P34_luogu_p5018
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
    vector<int> val(n + 1, 0), lc(n + 1, -1), rc(n + 1, -1);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i];
    }
    for (int i = 1; i <= n; ++i) {
        cin >> lc[i] >> rc[i];
    }

    // TODO: 求最大对称二叉子树的结点个数
    return 0;
}
