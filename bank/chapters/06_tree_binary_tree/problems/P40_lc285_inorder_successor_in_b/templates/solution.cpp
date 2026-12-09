// @ds-problem: 06_tree_binary_tree/P40_lc285_inorder_successor_in_b
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    int p = 0;
    if (!(cin >> n >> p)) {
        return 0;
    }
    vector<int> val(n + 1), lc(n + 1), rc(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    // TODO: 利用 BST 性质查找权值为 p 的结点的中序后继并输出，不存在则输出 NONE
    return 0;
}
