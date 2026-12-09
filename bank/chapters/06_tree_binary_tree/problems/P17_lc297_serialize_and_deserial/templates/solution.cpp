// @ds-problem: 06_tree_binary_tree/P17_lc297_serialize_and_deserial
#include <iostream>
#include <queue>
#include <string>
#include <vector>

using namespace std;

struct TreeNode {
    int val;
    TreeNode* left = nullptr;
    TreeNode* right = nullptr;
    explicit TreeNode(int v) : val(v) {}
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0;
    if (!(cin >> m)) {
        return 0;
    }
    vector<string> tokens(m);
    for (int i = 0; i < m; ++i) {
        cin >> tokens[i];
    }

    // TODO: 反序列化建树，输出规范层次序列化、前序遍历和中序遍历
    return 0;
}
