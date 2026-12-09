// @ds-problem: 06_tree_binary_tree/P44_lc701_insert_into_a_binary_s
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    int x = 0;
    if (!(cin >> n >> x)) {
        return 0;
    }
    vector<int> val(n + 2), lc(n + 2, 0), rc(n + 2, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    // TODO: 将 x 以叶结点方式插入 BST，并输出先序遍历与中序遍历
    return 0;
}
