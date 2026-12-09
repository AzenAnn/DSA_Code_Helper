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
    vector<int> val(n + 1, 0), lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    if (n == 0) {
        cout << "EMPTY\nEMPTY\n";
        return 0;
    }

    for (int i = 1; i <= n; ++i) {
        swap(lc[i], rc[i]);
    }

    // Iterative preorder
    {
        stack<int> st;
        st.push(1);
        bool first = true;
        while (!st.empty()) {
            int u = st.top();
            st.pop();
            if (!first) cout << ' ';
            first = false;
            cout << val[u];
            if (rc[u] != 0) st.push(rc[u]);
            if (lc[u] != 0) st.push(lc[u]);
        }
        cout << '\n';
    }

    // Iterative inorder
    {
        stack<int> st;
        int cur = 1;
        bool first = true;
        while (cur != 0 || !st.empty()) {
            while (cur != 0) {
                st.push(cur);
                cur = lc[cur];
            }
            cur = st.top();
            st.pop();
            if (!first) cout << ' ';
            first = false;
            cout << val[cur];
            cur = rc[cur];
        }
        cout << '\n';
    }

    return 0;
}
