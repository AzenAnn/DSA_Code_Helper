// @ds-problem: 06_tree_binary_tree/P45_lc450_delete_node_in_a_bst
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    int key = 0;
    if (!(cin >> n >> key)) {
        return 0;
    }
    vector<int> val(n + 1), lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    // TODO: 按规则删除 key（度为 2 时用中序后继替代），输出 EMPTY 或先序/中序遍历
    return 0;
}
