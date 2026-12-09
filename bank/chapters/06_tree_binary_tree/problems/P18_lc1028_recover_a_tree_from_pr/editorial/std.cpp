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

    string s;
    if (!(cin >> s)) {
        return 0;
    }

    vector<int> val, lc, rc;
    vector<int> path;
    size_t i = 0;
    size_t m = s.size();

    while (i < m) {
        int depth = 0;
        while (i < m && s[i] == '-') {
            ++depth;
            ++i;
        }
        int num = 0;
        while (i < m && s[i] >= '0' && s[i] <= '9') {
            num = num * 10 + (s[i] - '0');
            ++i;
        }
        int u = static_cast<int>(val.size());
        val.push_back(num);
        lc.push_back(-1);
        rc.push_back(-1);

        while (static_cast<int>(path.size()) > depth) {
            path.pop_back();
        }
        if (!path.empty()) {
            int p = path.back();
            if (lc[p] == -1) {
                lc[p] = u;
            } else {
                rc[p] = u;
            }
        }
        path.push_back(u);
    }

    // 1. 规范层次序列化
    vector<string> ser;
    queue<int> q;
    q.push(0);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        if (u == -1) {
            ser.push_back("null");
        } else {
            ser.push_back(to_string(val[u]));
            q.push(lc[u]);
            q.push(rc[u]);
        }
    }
    while (!ser.empty() && ser.back() == "null") {
        ser.pop_back();
    }
    for (size_t k = 0; k < ser.size(); ++k) {
        if (k > 0) {
            cout << ' ';
        }
        cout << ser[k];
    }
    cout << '\n';

    // 2. 迭代中序遍历
    vector<int> ino, st;
    int cur = 0;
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

    // 3. 迭代后序遍历
    vector<int> post;
    st.clear();
    cur = 0;
    int prev = -1;
    while (cur != -1 || !st.empty()) {
        while (cur != -1) {
            st.push_back(cur);
            cur = lc[cur];
        }
        int top = st.back();
        if (rc[top] != -1 && rc[top] != prev) {
            cur = rc[top];
        } else {
            post.push_back(val[top]);
            prev = top;
            st.pop_back();
        }
    }

    print_ints(ino);
    print_ints(post);
    return 0;
}
