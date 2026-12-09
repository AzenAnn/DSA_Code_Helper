#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    int x = 0;
    if (!(cin >> n >> x)) {
        return 0;
    }

    vector<int> val(n + 2), lc(n + 2, 0), rc(n + 2, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    int newId = n + 1;
    val[newId] = x;
    int root = 1;
    if (n == 0) {
        root = newId;
    } else {
        int cur = 1;
        while (true) {
            if (x < val[cur]) {
                if (lc[cur] == 0) {
                    lc[cur] = newId;
                    break;
                }
                cur = lc[cur];
            } else {
                if (rc[cur] == 0) {
                    rc[cur] = newId;
                    break;
                }
                cur = rc[cur];
            }
        }
    }

    // Iterative preorder
    vector<int> pre;
    pre.reserve(static_cast<size_t>(n + 1));
    {
        vector<int> st;
        st.push_back(root);
        while (!st.empty()) {
            int u = st.back();
            st.pop_back();
            pre.push_back(val[u]);
            if (rc[u] != 0) st.push_back(rc[u]);
            if (lc[u] != 0) st.push_back(lc[u]);
        }
    }

    // Iterative inorder
    vector<int> ino;
    ino.reserve(static_cast<size_t>(n + 1));
    {
        vector<int> st;
        int cur = root;
        while (cur != 0 || !st.empty()) {
            while (cur != 0) {
                st.push_back(cur);
                cur = lc[cur];
            }
            cur = st.back();
            st.pop_back();
            ino.push_back(val[cur]);
            cur = rc[cur];
        }
    }

    for (size_t i = 0; i < pre.size(); ++i) {
        if (i > 0) cout << ' ';
        cout << pre[i];
    }
    cout << "\n";
    for (size_t i = 0; i < ino.size(); ++i) {
        if (i > 0) cout << ' ';
        cout << ino[i];
    }
    cout << "\n";
    return 0;
}
