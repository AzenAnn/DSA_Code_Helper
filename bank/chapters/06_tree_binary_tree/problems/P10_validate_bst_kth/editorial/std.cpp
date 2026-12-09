// @ds-problem: 06_tree_binary_tree/P10_validate_bst_kth
#include <iostream>
#include <stack>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) {
        return 0;
    }

    vector<int> val(n + 1), lc(n + 1), rc(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    stack<int> st;
    int cur = 1;
    bool hasPrev = false;
    int prevVal = 0;
    int cnt = 0;
    int kthVal = 0;
    bool ok = true;

    while (cur != 0 || !st.empty()) {
        while (cur != 0) {
            st.push(cur);
            cur = lc[cur];
        }
        cur = st.top();
        st.pop();

        if (hasPrev && val[cur] <= prevVal) {
            ok = false;
            break;
        }
        hasPrev = true;
        prevVal = val[cur];
        ++cnt;
        if (cnt == k) {
            kthVal = val[cur];
        }
        cur = rc[cur];
    }

    if (!ok) {
        cout << "NO\n";
    } else {
        cout << "YES " << kthVal << '\n';
    }
    return 0;
}
