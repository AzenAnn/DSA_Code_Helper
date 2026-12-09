#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    int key = 0;
    if (!(cin >> n >> key)) {
        return 0;
    }

    vector<int> val(n + 1), lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    int root = (n > 0) ? 1 : 0;

    // Iterative search for target node and its parent
    int par = 0;
    int cur = root;
    bool isLeft = false;
    while (cur != 0 && val[cur] != key) {
        par = cur;
        if (key < val[cur]) {
            cur = lc[cur];
            isLeft = true;
        } else {
            cur = rc[cur];
            isLeft = false;
        }
    }

    if (cur != 0) {
        if (lc[cur] != 0 && rc[cur] != 0) {
            // Find inorder successor (leftmost node in right subtree)
            int spar = cur;
            int succ = rc[cur];
            while (lc[succ] != 0) {
                spar = succ;
                succ = lc[succ];
            }
            val[cur] = val[succ];
            // Unlink succ (succ has no left child)
            if (spar == cur) {
                rc[cur] = rc[succ];
            } else {
                lc[spar] = rc[succ];
            }
        } else {
            int child = (lc[cur] != 0) ? lc[cur] : rc[cur];
            if (par == 0) {
                root = child;
            } else if (isLeft) {
                lc[par] = child;
            } else {
                rc[par] = child;
            }
        }
    }

    if (root == 0) {
        cout << "EMPTY\n";
        return 0;
    }

    // Iterative preorder
    vector<int> pre;
    pre.reserve(static_cast<size_t>(n));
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
    ino.reserve(static_cast<size_t>(n));
    {
        vector<int> st;
        int p = root;
        while (p != 0 || !st.empty()) {
            while (p != 0) {
                st.push_back(p);
                p = lc[p];
            }
            p = st.back();
            st.pop_back();
            ino.push_back(val[p]);
            p = rc[p];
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
