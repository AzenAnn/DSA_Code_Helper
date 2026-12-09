// @ds-problem: 06_tree_binary_tree/P14_lc222_count_complete_tree_no
#include <iostream>
#include <string>
#include <vector>

using namespace std;

struct TreeNode {
    int val = 0;
    TreeNode* left = nullptr;
    TreeNode* right = nullptr;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    vector<string> tokens;
    string tok;
    while (cin >> tok) {
        tokens.push_back(tok);
    }
    if (tokens.empty()) {
        return 0;
    }

    // TODO: 将层序顺序存储转为二叉链表，并用 O(log^2 n) 算法统计完全二叉树节点个数
    return 0;
}
