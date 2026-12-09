// @ds-problem: 06_tree_binary_tree/P32_lc226_invert_binary_tree
#include <iostream>
#include <stack>
#include <utility>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> val(n + 1, 0), lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    // TODO: 翻转二叉树，并输出翻转后的先序遍历与中序遍历（空树输出两行 EMPTY）
    return 0;
}
