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
    queue<int> bfs;
    bfs.push(root);
    while (!bfs.empty()) {
        size_t sz = bfs.size();
        for (size_t i = 0; i < sz; ++i) {
            int u = bfs.front();
            bfs.pop();
            if (i + 1 == sz) {
                ans.push_back(val[u]);
            }
            if (lc[u] != -1) {
                bfs.push(lc[u]);
            }
            if (rc[u] != -1) {
                bfs.push(rc[u]);
            }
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
