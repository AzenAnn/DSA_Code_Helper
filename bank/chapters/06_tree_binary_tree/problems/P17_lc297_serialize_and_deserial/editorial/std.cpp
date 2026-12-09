#include <iostream>
#include <queue>
#include <string>
#include <vector>

using namespace std;

static void print_ints(const vector<int>& seq) {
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

    int m = 0;
    if (!(cin >> m)) {
        return 0;
    }
    vector<string> tokens(m);
    for (int i = 0; i < m; ++i) {
        cin >> tokens[i];
    }

    if (m == 0 || tokens[0] == "null") {
        cout << "EMPTY\nEMPTY\nEMPTY\n";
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

    // 规范层次序列化
    vector<string> ser;
    queue<int> sq;
    sq.push(root);
    while (!sq.empty()) {
        int u = sq.front();
        sq.pop();
        if (u == -1) {
            ser.push_back("null");
        } else {
            ser.push_back(to_string(val[u]));
            sq.push(lc[u]);
            sq.push(rc[u]);
        }
    }
    while (!ser.empty() && ser.back() == "null") {
        ser.pop_back();
    }
    for (size_t i = 0; i < ser.size(); ++i) {
        if (i > 0) {
            cout << ' ';
        }
        cout << ser[i];
    }
    cout << '\n';

    // 迭代前序遍历
    vector<int> pre;
    vector<int> st;
    st.push_back(root);
    while (!st.empty()) {
        int u = st.back();
        st.pop_back();
        pre.push_back(val[u]);
        if (rc[u] != -1) {
            st.push_back(rc[u]);
        }
        if (lc[u] != -1) {
            st.push_back(lc[u]);
        }
    }

    // 迭代中序遍历
    vector<int> ino;
    st.clear();
    int cur = root;
    while (cur != -1 || !st.empty()) {
        while (cur != -1) {
            st.push_back(cur);
            cur = lc[cur];
        }
        cur = st.back();
        st.pop_back();
        ino.push_back(val[cur]);
        cur = rc[cur];
    }

    print_ints(pre);
    print_ints(ino);
    return 0;
}
