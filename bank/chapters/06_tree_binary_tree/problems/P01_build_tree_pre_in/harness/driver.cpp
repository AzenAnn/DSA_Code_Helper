#include <iostream>
#include <queue>
#include <vector>

#ifndef DSA_TREE_NODE_DEFINED
#define DSA_TREE_NODE_DEFINED
struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};
#endif

#include "solution.cpp"

namespace dsa_driver {

void destroyTree(TreeNode* root) {
    if (!root) return;
    std::queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        TreeNode* cur = q.front();
        q.pop();
        if (cur->left) q.push(cur->left);
        if (cur->right) q.push(cur->right);
        delete cur;
    }
}

}  // namespace dsa_driver

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0;
    if (!(std::cin >> n)) {
        return 0;
    }

    std::vector<int> preorder(n), inorder(n);
    for (int i = 0; i < n; ++i) {
        std::cin >> preorder[i];
    }
    for (int i = 0; i < n; ++i) {
        std::cin >> inorder[i];
    }

    TreeNode* root = buildTree(preorder, inorder);
    if (!root) {
        std::cout << "EMPTY\n";
        return 0;
    }

    std::queue<TreeNode*> q;
    q.push(root);
    bool first = true;
    while (!q.empty()) {
        TreeNode* cur = q.front();
        q.pop();
        if (!first) {
            std::cout << ' ';
        }
        first = false;
        std::cout << cur->val;
        if (cur->left) q.push(cur->left);
        if (cur->right) q.push(cur->right);
    }
    std::cout << '\n';

    dsa_driver::destroyTree(root);
    return 0;
}
