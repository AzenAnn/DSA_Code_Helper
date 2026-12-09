// @ds-problem: 06_tree_binary_tree/P18_lc1028_recover_a_tree_from_pr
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

    string traversal;
    if (!(cin >> traversal)) {
        return 0;
    }

    // TODO: 还原二叉树，输出规范层次序列化、中序遍历与后序遍历
    return 0;
}
