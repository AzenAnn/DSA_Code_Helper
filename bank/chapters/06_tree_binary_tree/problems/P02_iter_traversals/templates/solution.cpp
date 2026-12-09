// @ds-problem: 06_tree_binary_tree/P02_iter_traversals
#include <iostream>
#include <queue>
#include <stack>
#include <string>

using namespace std;

struct BNode {
    char data;
    BNode* left = nullptr;
    BNode* right = nullptr;
    explicit BNode(char c) : data(c) {}
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) {
        return 0;
    }

    // TODO: 建树并输出中序遍历、后序遍历、树高和叶子数
    return 0;
}
