#include <iostream>
#include <stack>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, target = 0;
    if (!(cin >> n >> target)) {
        return 0;
    }
    vector<int> val(n + 1, 0), lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    int cur = 1;
    while (cur != 0) {
        if (val[cur] == target) {
            break;
        } else if (target < val[cur]) {
            cur = lc[cur];
        } else {
            cur = rc[cur];
        }
    }

    if (cur == 0) {
        cout << "NONE\n";
        return 0;
    }

    stack<int> st;
    st.push(cur);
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
    return 0;
}
