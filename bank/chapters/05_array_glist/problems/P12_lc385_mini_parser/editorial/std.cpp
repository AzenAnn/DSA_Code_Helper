#include <algorithm>
#include <cctype>
#include <iostream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

struct Node {
    bool isInt = false;
    int val = 0;
    vector<int> children;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) return 0;

    vector<Node> nodes;
    nodes.reserve(s.size() / 2 + 2);

    auto newIntNode = [&](int v) -> int {
        int id = static_cast<int>(nodes.size());
        nodes.push_back(Node{true, v, {}});
        return id;
    };
    auto newListNode = [&]() -> int {
        int id = static_cast<int>(nodes.size());
        nodes.push_back(Node{false, 0, {}});
        return id;
    };

    int root = -1;
    int n = static_cast<int>(s.size());

    if (s[0] != '[') {
        root = newIntNode(stoi(s));
    } else {
        vector<int> st;
        int i = 0;
        while (i < n) {
            if (s[i] == '[') {
                int id = newListNode();
                if (!st.empty()) {
                    nodes[st.back()].children.push_back(id);
                } else {
                    root = id;
                }
                st.push_back(id);
                ++i;
            } else if (s[i] == ']') {
                st.pop_back();
                ++i;
            } else if (s[i] == ',') {
                ++i;
            } else {
                int sign = 1;
                if (s[i] == '-') {
                    sign = -1;
                    ++i;
                }
                int num = 0;
                while (i < n && isdigit(static_cast<unsigned char>(s[i]))) {
                    num = num * 10 + (s[i] - '0');
                    ++i;
                }
                int id = newIntNode(sign * num);
                nodes[st.back()].children.push_back(id);
            }
        }
    }

    // Iterative traversal to compute depth, atoms(val, level), sum, and serialized string
    vector<int> order;
    vector<int> level(nodes.size(), 0);
    vector<pair<int, int>> atoms;
    long long totalSum = 0;

    // Pre-order stack: (nodeId, state) where state=0 enter, state=1 exit
    vector<pair<int, int>> dfs;
    dfs.emplace_back(root, 0);
    string serialized;
    serialized.reserve(s.size());

    while (!dfs.empty()) {
        auto [u, state] = dfs.back();
        dfs.pop_back();
        if (state == 0) {
            order.push_back(u);
            if (nodes[u].isInt) {
                atoms.emplace_back(nodes[u].val, level[u]);
                totalSum += nodes[u].val;
                serialized += to_string(nodes[u].val);
            } else {
                serialized.push_back('[');
                dfs.emplace_back(u, 1);
                const auto& ch = nodes[u].children;
                for (int idx = static_cast<int>(ch.size()) - 1; idx >= 0; --idx) {
                    int v = ch[idx];
                    level[v] = level[u] + 1;
                    if (idx + 1 < static_cast<int>(ch.size())) {
                        dfs.emplace_back(-1, 2); // comma marker
                    }
                    dfs.emplace_back(v, 0);
                }
            }
        } else if (state == 1) {
            serialized.push_back(']');
        } else {
            serialized.push_back(',');
        }
    }

    // Bottom-up depth computation using reverse preorder
    vector<int> depth(nodes.size(), 0);
    for (int idx = static_cast<int>(order.size()) - 1; idx >= 0; --idx) {
        int u = order[idx];
        if (nodes[u].isInt) {
            depth[u] = 0;
        } else {
            int mx = 0;
            for (int v : nodes[u].children) {
                if (depth[v] > mx) mx = depth[v];
            }
            depth[u] = 1 + mx;
        }
    }

    cout << depth[root] << ' ' << atoms.size() << ' ' << totalSum << '\n';
    if (atoms.empty()) {
        cout << "EMPTY\n";
    } else {
        for (size_t i = 0; i < atoms.size(); ++i) {
            if (i) cout << ' ';
            cout << atoms[i].first << '@' << atoms[i].second;
        }
        cout << '\n';
    }
    cout << serialized << '\n';
    return 0;
}
