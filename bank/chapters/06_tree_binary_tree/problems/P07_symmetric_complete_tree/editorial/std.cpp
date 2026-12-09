// @ds-problem: 06_tree_binary_tree/P07_symmetric_complete_tree
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

using namespace std;

bool isSymmetric(const vector<int>& val, const vector<int>& lc, const vector<int>& rc) {
    queue<pair<int, int>> q;
    q.push({lc[1], rc[1]});
    while (!q.empty()) {
        auto [u, v] = q.front();
        q.pop();
        if (u == 0 && v == 0) {
            continue;
        }
        if (u == 0 || v == 0 || val[u] != val[v]) {
            return false;
        }
        q.push({lc[u], rc[v]});
        q.push({rc[u], lc[v]});
    }
    return true;
}

bool isComplete(const vector<int>& lc, const vector<int>& rc) {
    queue<int> q;
    q.push(1);
    bool seenNull = false;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        if (u == 0) {
            seenNull = true;
        } else {
            if (seenNull) {
                return false;
            }
            q.push(lc[u]);
            q.push(rc[u]);
        }
    }
    return true;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    if (n == 0) {
        cout << "YES\nYES\n";
        return 0;
    }

    vector<int> val(n + 1), lc(n + 1), rc(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    cout << (isSymmetric(val, lc, rc) ? "YES\n" : "NO\n");
    cout << (isComplete(lc, rc) ? "YES\n" : "NO\n");
    return 0;
}
