#include <iostream>
#include <vector>

using namespace std;

static void print_seq(const vector<int>& seq) {
    for (size_t i = 0; i < seq.size(); ++i) {
        if (i > 0) {
            cout << ' ';
        }
        cout << seq[i];
    }
    cout << '\n';
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> lc[i] >> rc[i];
    }

    // 1. 迭代前序遍历
    vector<int> pre;
    pre.reserve(n);
    vector<int> st;
    st.reserve(n);
    st.push_back(1);
    while (!st.empty()) {
        int u = st.back();
        st.pop_back();
        pre.push_back(u);
        if (rc[u] != 0) {
            st.push_back(rc[u]);
        }
        if (lc[u] != 0) {
            st.push_back(lc[u]);
        }
    }

    // 2. 迭代中序遍历
    vector<int> ino;
    ino.reserve(n);
    st.clear();
    int cur = 1;
    while (cur != 0 || !st.empty()) {
        while (cur != 0) {
            st.push_back(cur);
            cur = lc[cur];
        }
        cur = st.back();
        st.pop_back();
        ino.push_back(cur);
        cur = rc[cur];
    }

    // 3. 迭代后序遍历
    vector<int> post;
    post.reserve(n);
    st.clear();
    cur = 1;
    int prev = 0;
    while (cur != 0 || !st.empty()) {
        while (cur != 0) {
            st.push_back(cur);
            cur = lc[cur];
        }
        int top = st.back();
        if (rc[top] != 0 && rc[top] != prev) {
            cur = rc[top];
        } else {
            post.push_back(top);
            prev = top;
            st.pop_back();
        }
    }

    print_seq(pre);
    print_seq(ino);
    print_seq(post);
    return 0;
}
