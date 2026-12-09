// @ds-problem: 06_tree_binary_tree/P25_lc102_binary_tree_level_orde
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

    // TODO: 由层次序列建树并按题目要求输出结果
    return 0;
}
