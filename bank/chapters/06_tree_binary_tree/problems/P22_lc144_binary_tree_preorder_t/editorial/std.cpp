#include <iostream>
#include <queue>
#include <string>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0;
    if (!(cin >> m)) {
        return 0;
    }
    vector<string> tokens(m);
    for (int i = 0; i < m; ++i) {
        cin >> tokens[i];
    }

    if (m == 0 || tokens[0] == "null") {
        cout << "EMPTY\n";
        return 0;
    }

    vector<int> val, lc, rc;
    val.reserve(m);
    lc.reserve(m);
    rc.reserve(m);

    auto new_node = [&](int v) -> int {
        int id = static_cast<int>(val.size());
        val.push_back(v);
        lc.push_back(-1);
        rc.push_back(-1);
        return id;
    };

    int root = new_node(stoi(tokens[0]));
    queue<int> q;
    q.push(root);
    int idx = 1;
    while (!q.empty() && idx < m) {
        int u = q.front();
        q.pop();
        if (idx < m) {
            if (tokens[idx] != "null") {
                int v = new_node(stoi(tokens[idx]));
                lc[u] = v;
                q.push(v);
            }
            ++idx;
        }
        if (idx < m) {
            if (tokens[idx] != "null") {
                int v = new_node(stoi(tokens[idx]));
                rc[u] = v;
                q.push(v);
            }
            ++idx;
        }
    }

    vector<int> ans;
    ans.reserve(val.size());
    vector<int> st;
    st.push_back(root);
    while (!st.empty()) {
        int u = st.back();
        st.pop_back();
        ans.push_back(val[u]);
        if (rc[u] != -1) {
            st.push_back(rc[u]);
        }
        if (lc[u] != -1) {
            st.push_back(lc[u]);
        }
    }

    for (size_t i = 0; i < ans.size(); ++i) {
        if (i > 0) {
            cout << ' ';
        }
        cout << ans[i];
    }
    cout << '\n';
    return 0;
}
