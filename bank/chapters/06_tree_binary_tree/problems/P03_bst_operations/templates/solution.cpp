// @ds-problem: 06_tree_binary_tree/P03_bst_operations
#include <iostream>
#include <string>
#include <vector>

using namespace std;

struct BiNode {
    int data;
    BiNode* lchild = nullptr;
    BiNode* rchild = nullptr;
    explicit BiNode(int x) : data(x) {}
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int Q = 0;
    if (!(cin >> Q)) {
        return 0;
    }

    // TODO: 实现 BST 的 INSERT / DELETE / FIND 与最终中序遍历输出
    return 0;
}
