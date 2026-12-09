#include <algorithm>
#include <iostream>
#include <stack>
#include <string>
#include <vector>

using namespace std;

struct Node {
    char ch;
    int l;
    int r;
};

int prec(char op) {
    if (op == '+' || op == '-') return 1;
    if (op == '*' || op == '/') return 2;
    return 0;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) {
        return 0;
    }

    vector<Node> pool;
    pool.reserve(s.size() + 1);
    pool.push_back({'\0', 0, 0});  // 1-indexed pool

    vector<int> vals;
    vector<char> ops;

    auto applyOp = [&]() {
        char op = ops.back();
        ops.pop_back();
        int r = vals.back();
        vals.pop_back();
        int l = vals.back();
        vals.pop_back();
        int id = static_cast<int>(pool.size());
        pool.push_back({op, l, r});
        vals.push_back(id);
    };

    for (char c : s) {
        if (c >= '0' && c <= '9') {
            int id = static_cast<int>(pool.size());
            pool.push_back({c, 0, 0});
            vals.push_back(id);
        } else if (c == '(') {
            ops.push_back(c);
        } else if (c == ')') {
            while (!ops.empty() && ops.back() != '(') {
                applyOp();
            }
            if (!ops.empty() && ops.back() == '(') {
                ops.pop_back();
            }
        } else {
            while (!ops.empty() && ops.back() != '(' && prec(ops.back()) >= prec(c)) {
                applyOp();
            }
            ops.push_back(c);
        }
    }
    while (!ops.empty()) {
        applyOp();
    }

    int root = vals.back();

    // Iterative preorder
    string pre;
    pre.reserve(pool.size());
    {
        vector<int> st;
        st.push_back(root);
        while (!st.empty()) {
            int u = st.back();
            st.pop_back();
            pre.push_back(pool[u].ch);
            if (pool[u].r != 0) st.push_back(pool[u].r);
            if (pool[u].l != 0) st.push_back(pool[u].l);
        }
    }

    // Iterative postorder (root -> right -> left, then reverse)
    string post;
    post.reserve(pool.size());
    {
        vector<int> st;
        st.push_back(root);
        while (!st.empty()) {
            int u = st.back();
            st.pop_back();
            post.push_back(pool[u].ch);
            if (pool[u].l != 0) st.push_back(pool[u].l);
            if (pool[u].r != 0) st.push_back(pool[u].r);
        }
        reverse(post.begin(), post.end());
    }

    cout << pre << "\n" << post << "\n";
    return 0;
}
