// @ds-problem: 06_tree_binary_tree/P50_luogu_p3369
#include <iostream>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    while (n--) {
        int opt = 0;
        int x = 0;
        cin >> opt >> x;
        // TODO: 使用平衡树（如 AVL / Treap）实现 6 种基本操作
        (void)opt;
        (void)x;
    }
    return 0;
}
