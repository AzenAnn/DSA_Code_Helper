// @ds-problem: 06_tree_binary_tree/P12_nary_tree_depth_trav
#include <algorithm>
#include <iostream>
#include <stack>
#include <utility>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }

    vector<int> fc(n + 1, 0), ns(n + 1, 0);
    int leaves = 0;
    for (int i = 1; i <= n; ++i) {
        int c = 0;
        cin >> c;
        if (c == 0) {
            ++leaves;
        }
        int prev = 0;
        for (int j = 0; j < c; ++j) {
            int child = 0;
            cin >> child;
            if (j == 0) {
                fc[i] = child;
            } else {
                ns[prev] = child;
            }
            prev = child;
        }
    }

    // 1. 多叉树先根遍历 == 孩子兄弟二叉树先序遍历（非递归）
    vector<int> pre;
    pre.reserve(n);
    {
        stack<int> st;
        st.push(1);
        while (!st.empty()) {
            int u = st.top();
            st.pop();
            pre.push_back(u);
            if (ns[u] != 0) st.push(ns[u]);
            if (fc[u] != 0) st.push(fc[u]);
        }
    }

    // 2. 多叉树后根遍历 == 孩子兄弟二叉树中序遍历（非递归）
    vector<int> post;
    post.reserve(n);
    {
        stack<int> st;
        int cur = 1;
        while (cur != 0 || !st.empty()) {
            while (cur != 0) {
                st.push(cur);
                cur = fc[cur];
            }
            cur = st.top();
            st.pop();
            post.push_back(cur);
            cur = ns[cur];
        }
    }

    // 3. 多叉树高度：长子深度 + 1，右兄弟深度不变
    int height = 0;
    {
        stack<pair<int, int>> st;
        st.push({1, 1});
        while (!st.empty()) {
            auto [u, d] = st.top();
            st.pop();
            height = max(height, d);
            if (ns[u] != 0) st.push({ns[u], d});
            if (fc[u] != 0) st.push({fc[u], d + 1});
        }
    }

    for (int i = 0; i < n; ++i) {
        if (i > 0) cout << ' ';
        cout << pre[i];
    }
    cout << '\n';
    for (int i = 0; i < n; ++i) {
        if (i > 0) cout << ' ';
        cout << post[i];
    }
    cout << '\n';
    cout << height << ' ' << leaves << '\n';
    return 0;
}
