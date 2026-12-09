#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }

    vector<vector<int>> a(n + 1, vector<int>(n + 1, 0));
    vector<vector<int>> tmp(n + 1, vector<int>(n + 1, 0));
    int cnt = 0;
    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= n; ++j) {
            a[i][j] = ++cnt;
        }
    }

    for (int op = 0; op < m; ++op) {
        int x = 0, y = 0, r = 0, z = 0;
        cin >> x >> y >> r >> z;
        if (r == 0) {
            continue;
        }
        if (z == 0) {
            for (int dr = -r; dr <= r; ++dr) {
                for (int dc = -r; dc <= r; ++dc) {
                    tmp[x + dc][y - dr] = a[x + dr][y + dc];
                }
            }
        } else {
            for (int dr = -r; dr <= r; ++dr) {
                for (int dc = -r; dc <= r; ++dc) {
                    tmp[x - dc][y + dr] = a[x + dr][y + dc];
                }
            }
        }
        for (int i = x - r; i <= x + r; ++i) {
            for (int j = y - r; j <= y + r; ++j) {
                a[i][j] = tmp[i][j];
            }
        }
    }

    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= n; ++j) {
            if (j > 1) {
                cout << ' ';
            }
            cout << a[i][j];
        }
        cout << '\n';
    }
    return 0;
}
