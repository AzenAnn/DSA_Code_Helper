#include <iostream>
#include <queue>
#include <string>
#include <unordered_map>
#include <vector>

using namespace std;

struct Frame {
    int preL;
    int preR;
    int inL;
    int inR;
    int parent;
    int side;  // 0 = left, 1 = right
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> pre(n), ino(n);
    for (int i = 0; i < n; ++i) {
        cin >> pre[i];
    }
    unordered_map<int, int> in_pos;
    in_pos.reserve(static_cast<size_t>(n) * 2);
    for (int i = 0; i < n; ++i) {
        cin >> ino[i];
        in_pos[ino[i]] = i;
    }

    vector<int> val(n, 0), lc(n, -1), rc(n, -1);
    int next_id = 0;
    int root = -1;

    vector<Frame> frames;
    frames.reserve(n);
    frames.push_back({0, n - 1, 0, n - 1, -1, 0});

    while (!frames.empty()) {
        Frame f = frames.back();
        frames.pop_back();

        int u = next_id++;
        val[u] = pre[f.preL];
        if (f.parent == -1) {
            root = u;
        } else if (f.side == 0) {
            lc[f.parent] = u;
        } else {
            rc[f.parent] = u;
        }

        int pos = in_pos[val[u]];
        int leftSize = pos - f.inL;
        if (pos < f.inR) {
            frames.push_back({f.preL + leftSize + 1, f.preR, pos + 1, f.inR, u, 1});
        }
        if (leftSize > 0) {
            frames.push_back({f.preL + 1, f.preL + leftSize, f.inL, pos - 1, u, 0});
        }
    }

    // 1. 规范层次序列化
    vector<string> ser;
    queue<int> q;
    q.push(root);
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
    for (size_t i = 0; i < ser.size(); ++i) {
        if (i > 0) {
            cout << ' ';
        }
        cout << ser[i];
    }
    cout << '\n';

    // 2. 迭代后序遍历
    vector<int> post, st;
    post.reserve(n);
    int cur = root;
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
    for (size_t i = 0; i < post.size(); ++i) {
        if (i > 0) {
            cout << ' ';
        }
        cout << post[i];
    }
    cout << '\n';
    return 0;
}
