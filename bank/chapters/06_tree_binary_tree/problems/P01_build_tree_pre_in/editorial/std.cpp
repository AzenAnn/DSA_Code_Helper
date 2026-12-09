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

namespace dsa_std {

TreeNode* buildHelper(
    const std::vector<int>& pre,
    int ps,
    int pe,
    const std::vector<int>& in,
    int is,
    int ie,
    const std::unordered_map<int, int>& posMap
) {
    if (ps > pe || is > ie) {
        return nullptr;
    }
    int rootVal = pre[ps];
    TreeNode* root = new TreeNode(rootVal);
    int rootIdx = posMap.at(rootVal);
    int leftSize = rootIdx - is;
    root->left = buildHelper(pre, ps + 1, ps + leftSize, in, is, rootIdx - 1, posMap);
    root->right = buildHelper(pre, ps + leftSize + 1, pe, in, rootIdx + 1, ie, posMap);
    return root;
}

}  // namespace dsa_std

TreeNode* buildTree(const std::vector<int>& preorder, const std::vector<int>& inorder) {
    int n = static_cast<int>(preorder.size());
    if (n == 0 || static_cast<int>(inorder.size()) != n) {
        return nullptr;
    }
    std::unordered_map<int, int> posMap;
    posMap.reserve(static_cast<std::size_t>(n) * 2);
    for (int i = 0; i < n; ++i) {
        posMap[inorder[i]] = i;
    }
    return dsa_std::buildHelper(preorder, 0, n - 1, inorder, 0, n - 1, posMap);
}
