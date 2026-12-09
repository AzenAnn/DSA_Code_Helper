// @ds-problem: 06_tree_binary_tree/P29_lc700_search_in_a_binary_sea
#include <iostream>
#include <stack>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, target = 0;
    if (!(cin >> n >> target)) {
        return 0;
    }
    vector<int> val(n + 1, 0), lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    // TODO: 在 BST 中查找值为 target 的结点并输出其子树先序遍历（不存在输出 NONE）
    return 0;
}
