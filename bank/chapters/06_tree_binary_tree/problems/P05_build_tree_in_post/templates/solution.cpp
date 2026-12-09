// @ds-problem: 06_tree_binary_tree/P05_build_tree_in_post
#include <iostream>
#include <stack>
#include <unordered_map>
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
        cout << "EMPTY\n";
        return 0;
    }

    vector<int> inorder(n), postorder(n);
    for (int i = 0; i < n; ++i) {
        cin >> inorder[i];
    }
    for (int i = 0; i < n; ++i) {
        cin >> postorder[i];
    }

    // TODO: 利用哈希表定位根结点，求出并输出先序遍历序列
    return 0;
}
