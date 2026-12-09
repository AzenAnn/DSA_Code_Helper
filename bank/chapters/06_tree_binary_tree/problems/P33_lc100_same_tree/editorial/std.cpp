#include <iostream>
#include <queue>
#include <utility>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n1 = 0;
    if (!(cin >> n1)) {
        return 0;
    }
    vector<int> v1(n1 + 1, 0), l1(n1 + 1, 0), r1(n1 + 1, 0);
    for (int i = 1; i <= n1; ++i) {
        cin >> v1[i] >> l1[i] >> r1[i];
    }

    int n2 = 0;
    cin >> n2;
    vector<int> v2(n2 + 1, 0), l2(n2 + 1, 0), r2(n2 + 1, 0);
    for (int i = 1; i <= n2; ++i) {
        cin >> v2[i] >> l2[i] >> r2[i];
    }

    if (n1 != n2) {
        cout << "NO\n";
        return 0;
    }
    if (n1 == 0) {
        cout << "YES\n";
        return 0;
    }

    queue<pair<int, int>> q;
    q.push({1, 1});
    while (!q.empty()) {
        auto [u, v] = q.front();
        q.pop();
        if (u == 0 && v == 0) continue;
        if (u == 0 || v == 0) {
            cout << "NO\n";
            return 0;
        }
        if (v1[u] != v2[v]) {
            cout << "NO\n";
            return 0;
        }
        q.push({l1[u], l2[v]});
        q.push({r1[u], r2[v]});
    }

    cout << "YES\n";
    return 0;
}
