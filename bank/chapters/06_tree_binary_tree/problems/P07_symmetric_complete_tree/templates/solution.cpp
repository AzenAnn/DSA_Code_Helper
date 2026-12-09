// @ds-problem: 06_tree_binary_tree/P07_symmetric_complete_tree
#include <iostream>
#include <queue>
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
    if (n == 0) {
        cout << "YES\nYES\n";
        return 0;
    }

    vector<int> val(n + 1), lc(n + 1), rc(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    // TODO: 分别判定是否为对称二叉树与完全二叉树
    return 0;
}
