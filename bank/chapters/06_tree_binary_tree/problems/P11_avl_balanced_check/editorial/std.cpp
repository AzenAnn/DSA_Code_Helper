// @ds-problem: 06_tree_binary_tree/P11_avl_balanced_check
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

struct AVLNode {
    int key = 0;
    int height = 0;
    int left = 0;
    int right = 0;
};

class AVLTree {
public:
    explicit AVLTree(int cap) {
        pool_.reserve(static_cast<size_t>(cap) + 1);
        pool_.push_back(AVLNode{0, 0, 0, 0});  // 0 作为空结点哨兵
    }

    void insert(int key) {
        root_ = insertNode(root_, key);
    }

    int height() const {
        return pool_[root_].height;
    }

    void preorder(vector<int>& out) const {
        preorderDfs(root_, out);
    }

private:
    vector<AVLNode> pool_;
    int root_ = 0;

    int newNode(int key) {
        pool_.push_back(AVLNode{key, 1, 0, 0});
        return static_cast<int>(pool_.size()) - 1;
    }

    void updateHeight(int u) {
        pool_[u].height = 1 + max(pool_[pool_[u].left].height, pool_[pool_[u].right].height);
    }

    int balanceFactor(int u) const {
        return pool_[pool_[u].left].height - pool_[pool_[u].right].height;
    }

    // 右旋（处理 LL）
    int rotateRight(int y) {
        int x = pool_[y].left;
        int t2 = pool_[x].right;
        pool_[x].right = y;
        pool_[y].left = t2;
        updateHeight(y);
        updateHeight(x);
        return x;
    }

    // 左旋（处理 RR）
    int rotateLeft(int x) {
        int y = pool_[x].right;
        int t2 = pool_[y].left;
        pool_[y].left = x;
        pool_[x].right = t2;
        updateHeight(x);
        updateHeight(y);
        return y;
    }

    int insertNode(int u, int key) {
        if (u == 0) {
            return newNode(key);
        }
        if (key < pool_[u].key) {
            pool_[u].left = insertNode(pool_[u].left, key);
        } else {
            pool_[u].right = insertNode(pool_[u].right, key);
        }

        updateHeight(u);
        int bf = balanceFactor(u);

        if (bf > 1) {
            if (balanceFactor(pool_[u].left) < 0) {
                // LR 型：先对左孩子左旋
                pool_[u].left = rotateLeft(pool_[u].left);
            }
            // LL 型 / LR 第二步：对 u 右旋
            return rotateRight(u);
        }
        if (bf < -1) {
            if (balanceFactor(pool_[u].right) > 0) {
                // RL 型：先对右孩子右旋
                pool_[u].right = rotateRight(pool_[u].right);
            }
            // RR 型 / RL 第二步：对 u 左旋
            return rotateLeft(u);
        }
        return u;
    }

    void preorderDfs(int u, vector<int>& out) const {
        if (u == 0) return;
        out.push_back(pool_[u].key);
        preorderDfs(pool_[u].left, out);
        preorderDfs(pool_[u].right, out);
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    if (n == 0) {
        cout << "EMPTY\n0\n";
        return 0;
    }

    AVLTree tree(n);
    for (int i = 0; i < n; ++i) {
        int x = 0;
        cin >> x;
        tree.insert(x);
    }

    vector<int> pre;
    pre.reserve(n);
    tree.preorder(pre);

    for (int i = 0; i < n; ++i) {
        if (i > 0) cout << ' ';
        cout << pre[i];
    }
    cout << '\n' << tree.height() << '\n';
    return 0;
}
