// @ds-problem: 06_tree_binary_tree/P01_build_tree_pre_in
#include <unordered_map>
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

TreeNode* buildTree(const std::vector<int>& preorder, const std::vector<int>& inorder) {
    // TODO: 根据前序与中序遍历序列重构二叉树并返回根结点指针
    (void)preorder;
    (void)inorder;
    return nullptr;
}
