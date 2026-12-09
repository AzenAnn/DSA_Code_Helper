#include <algorithm>
#include <iostream>
#include <stack>
#include <unordered_set>
#include <utility>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) {
        return 0;
    }
    vector<int> val(n + 1, 0), lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }
    unordered_set<int> del;
    del.reserve(static_cast<size_t>(k) * 2 + 1);
    for (int i = 0; i < k; ++i) {
        int x = 0;
        cin >> x;
        del.insert(x);
    }

    vector<int> roots;
    vector<pair<int, bool>> st;
    st.push_back({1, true});
    while (!st.empty()) {
        auto [u, is_root] = st.back();
        st.pop_back();
        bool u_del = (del.count(val[u]) > 0);
        if (!u_del && is_root) {
            roots.push_back(u);
        }
        int l = lc[u];
        int r = rc[u];
        if (l != 0) {
            st.push_back({l, u_del});
            if (del.count(val[l]) > 0) lc[u] = 0;
        }
        if (r != 0) {
            st.push_back({r, u_del});
            if (del.count(val[r]) > 0) rc[u] = 0;
        }
    }

    if (roots.empty()) {
        cout << "EMPTY\n";
        return 0;
    }

    sort(roots.begin(), roots.end(), [&](int a, int b) {
        return val[a] < val[b];
    });

    cout << roots.size() << '\n';
    stack<int> pre;
    for (int root : roots) {
        pre.push(root);
        bool first = true;
        while (!pre.empty()) {
            int u = pre.top();
            pre.pop();
            if (!first) cout << ' ';
            first = false;
            cout << val[u];
            if (rc[u] != 0) pre.push(rc[u]);
            if (lc[u] != 0) pre.push(lc[u]);
        }
        cout << '\n';
    }
    return 0;
}
