// @ds-problem: 06_tree_binary_tree/P11_avl_balanced_check
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

struct AVLNode {
    int key;
    int height;
    int left;
    int right;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    if (n == 0) {
        cout << "EMPTY\n0\n";
        return 0;
    }

    vector<int> a(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    // TODO: 依次将 a[i] 插入 AVL 树（实现 LL/RR/LR/RL 旋转），输出先序遍历与树高
    return 0;
}
