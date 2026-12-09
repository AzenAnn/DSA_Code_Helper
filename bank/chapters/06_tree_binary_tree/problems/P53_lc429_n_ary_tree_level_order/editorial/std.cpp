#include <iostream>
#include <queue>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    if (n == 0) {
        cout << "EMPTY\n";
        return 0;
    }

    vector<int> val(n + 1, 0);
    vector<vector<int>> children(n + 1);
    for (int i = 1; i <= n; ++i) {
        int c = 0;
        cin >> val[i] >> c;
        children[i].resize(c);
        for (int j = 0; j < c; ++j) {
            cin >> children[i][j];
        }
    }

    queue<int> q;
    q.push(1);
    while (!q.empty()) {
        int sz = static_cast<int>(q.size());
        for (int i = 0; i < sz; ++i) {
            int u = q.front();
            q.pop();
            if (i > 0) {
                cout << ' ';
            }
            cout << val[u];
            for (int ch : children[u]) {
                q.push(ch);
            }
        }
        cout << '\n';
    }

    return 0;
}
