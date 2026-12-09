#include <iostream>
#include <string>
#include <vector>

using namespace std;

struct TreeNode {
    int val = 0;
    TreeNode* left = nullptr;
    TreeNode* right = nullptr;
};

int countNodes(TreeNode* root) {
    if (!root) {
        return 0;
    }
    int lh = 0;
    for (TreeNode* p = root; p != nullptr; p = p->left) {
        ++lh;
    }
    int rh = 0;
    for (TreeNode* p = root; p != nullptr; p = p->right) {
        ++rh;
    }
    if (lh == rh) {
        return (1 << lh) - 1;
    }
    return 1 + countNodes(root->left) + countNodes(root->right);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    vector<string> tokens;
    string tok;
    while (cin >> tok) {
        tokens.push_back(tok);
    }
    if (tokens.empty() || tokens[0] == "#") {
        cout << 0 << '\n';
        return 0;
    }

    const size_t m = tokens.size();
    vector<TreeNode> pool(m);
    vector<TreeNode*> ptrs(m, nullptr);
    for (size_t i = 0; i < m; ++i) {
        if (tokens[i] != "#") {
            pool[i].val = stoi(tokens[i]);
            ptrs[i] = &pool[i];
        }
    }
    for (size_t i = 0; i < m; ++i) {
        if (!ptrs[i]) {
            continue;
        }
        size_t l = 2 * i + 1;
        size_t r = 2 * i + 2;
        if (l < m) {
            ptrs[i]->left = ptrs[l];
        }
        if (r < m) {
            ptrs[i]->right = ptrs[r];
        }
    }

    cout << countNodes(ptrs[0]) << '\n';
    return 0;
}
