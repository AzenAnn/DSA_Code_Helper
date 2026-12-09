// @ds-problem: 06_tree_binary_tree/P03_bst_operations
#include <iostream>
#include <queue>
#include <stack>
#include <string>
#include <vector>

using namespace std;

struct BiNode {
    int data;
    BiNode* lchild = nullptr;
    BiNode* rchild = nullptr;
    explicit BiNode(int x) : data(x) {}
};

void insertBST(BiNode*& root, int k) {
    if (root == nullptr) {
        root = new BiNode(k);
        return;
    }
    if (k < root->data) {
        insertBST(root->lchild, k);
    } else if (k > root->data) {
        insertBST(root->rchild, k);
    }
}

bool findBST(BiNode* root, int k) {
    BiNode* p = root;
    while (p != nullptr) {
        if (k == p->data) return true;
        p = (k < p->data) ? p->lchild : p->rchild;
    }
    return false;
}

bool deleteBST(BiNode*& t, int k) {
    if (!t) return false;
    if (k < t->data) return deleteBST(t->lchild, k);
    if (k > t->data) return deleteBST(t->rchild, k);
    if (t->lchild && t->rchild) {
        BiNode* s = t->rchild;
        while (s->lchild) s = s->lchild;
        t->data = s->data;
        return deleteBST(t->rchild, s->data);
    }
    BiNode* old = t;
    t = t->lchild ? t->lchild : t->rchild;
    delete old;
    return true;
}

void inorderIter(BiNode* root, vector<int>& out) {
    stack<BiNode*> st;
    BiNode* p = root;
    while (p != nullptr || !st.empty()) {
        while (p != nullptr) {
            st.push(p);
            p = p->lchild;
        }
        p = st.top();
        st.pop();
        out.push_back(p->data);
        p = p->rchild;
    }
}

void destroyTree(BiNode* root) {
    if (!root) return;
    queue<BiNode*> q;
    q.push(root);
    while (!q.empty()) {
        BiNode* cur = q.front();
        q.pop();
        if (cur->lchild) q.push(cur->lchild);
        if (cur->rchild) q.push(cur->rchild);
        delete cur;
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int Q = 0;
    if (!(cin >> Q)) {
        return 0;
    }

    BiNode* root = nullptr;
    string op;
    int x = 0;
    for (int i = 0; i < Q; ++i) {
        cin >> op >> x;
        if (op == "INSERT") {
            insertBST(root, x);
        } else if (op == "DELETE") {
            deleteBST(root, x);
        } else if (op == "FIND") {
            cout << (findBST(root, x) ? "YES\n" : "NO\n");
        }
    }

    vector<int> seq;
    inorderIter(root, seq);
    if (seq.empty()) {
        cout << "EMPTY\n";
    } else {
        for (size_t i = 0; i < seq.size(); ++i) {
            if (i > 0) cout << ' ';
            cout << seq[i];
        }
        cout << '\n';
    }

    destroyTree(root);
    return 0;
}
