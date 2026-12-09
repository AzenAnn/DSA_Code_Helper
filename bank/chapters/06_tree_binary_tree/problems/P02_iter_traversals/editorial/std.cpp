// @ds-problem: 06_tree_binary_tree/P02_iter_traversals
#include <iostream>
#include <queue>
#include <stack>
#include <string>
#include <utility>

using namespace std;

struct BNode {
    char data;
    BNode* left = nullptr;
    BNode* right = nullptr;
    explicit BNode(char c) : data(c) {}
};

// 迭代式带 # 先序建树，避免极端斜树爆栈
BNode* buildPreIter(const string& s) {
    if (s.empty() || s[0] == '#') {
        return nullptr;
    }
    BNode* root = new BNode(s[0]);
    // pair<结点指针, 下一步挂接方向(0=左, 1=右)>
    stack<pair<BNode*, int>> st;
    st.push({root, 0});
    for (size_t i = 1; i < s.size() && !st.empty(); ++i) {
        char c = s[i];
        BNode* node = (c == '#') ? nullptr : new BNode(c);
        auto& top = st.top();
        if (top.second == 0) {
            top.first->left = node;
            top.second = 1;
        } else {
            top.first->right = node;
            st.pop();
        }
        if (node != nullptr) {
            st.push({node, 0});
        }
    }
    return root;
}

string inorderIter(BNode* root) {
    string res;
    stack<BNode*> st;
    BNode* p = root;
    while (p != nullptr || !st.empty()) {
        while (p != nullptr) {
            st.push(p);
            p = p->left;
        }
        p = st.top();
        st.pop();
        res += p->data;
        p = p->right;
    }
    return res;
}

string postorderIter(BNode* root) {
    string res;
    stack<BNode*> st;
    BNode* p = root;
    BNode* prev = nullptr;
    while (p != nullptr || !st.empty()) {
        while (p != nullptr) {
            st.push(p);
            p = p->left;
        }
        BNode* t = st.top();
        if (t->right != nullptr && t->right != prev) {
            p = t->right;
        } else {
            res += t->data;
            prev = t;
            st.pop();
        }
    }
    return res;
}

pair<int, int> heightAndLeaves(BNode* root) {
    if (!root) {
        return {0, 0};
    }
    queue<BNode*> q;
    q.push(root);
    int height = 0;
    int leaves = 0;
    while (!q.empty()) {
        int cnt = static_cast<int>(q.size());
        ++height;
        while (cnt--) {
            BNode* cur = q.front();
            q.pop();
            if (!cur->left && !cur->right) {
                ++leaves;
            }
            if (cur->left) q.push(cur->left);
            if (cur->right) q.push(cur->right);
        }
    }
    return {height, leaves};
}

void destroyIter(BNode* root) {
    if (!root) return;
    queue<BNode*> q;
    q.push(root);
    while (!q.empty()) {
        BNode* cur = q.front();
        q.pop();
        if (cur->left) q.push(cur->left);
        if (cur->right) q.push(cur->right);
        delete cur;
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) {
        return 0;
    }

    BNode* root = buildPreIter(s);
    if (!root) {
        cout << "EMPTY\nEMPTY\n0 0\n";
        return 0;
    }

    cout << inorderIter(root) << '\n';
    cout << postorderIter(root) << '\n';
    auto [h, leaves] = heightAndLeaves(root);
    cout << h << ' ' << leaves << '\n';

    destroyIter(root);
    return 0;
}
