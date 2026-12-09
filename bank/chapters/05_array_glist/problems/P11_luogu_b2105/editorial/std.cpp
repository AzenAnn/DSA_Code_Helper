#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m, k;
    if (!(cin >> n >> m >> k)) return 0;

    vector<vector<long long>> a(n, vector<long long>(m));
    vector<vector<long long>> b(m, vector<long long>(k));
    for (int i = 0; i < n; ++i) {
        for (int p = 0; p < m; ++p) {
            cin >> a[i][p];
        }
    }
    for (int p = 0; p < m; ++p) {
        for (int j = 0; j < k; ++j) {
            cin >> b[p][j];
        }
    }

    vector<vector<long long>> c(n, vector<long long>(k, 0));
    for (int i = 0; i < n; ++i) {
        for (int p = 0; p < m; ++p) {
            long long aip = a[i][p];
            if (aip == 0) continue;
            for (int j = 0; j < k; ++j) {
                c[i][j] += aip * b[p][j];
            }
        }
    }

    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < k; ++j) {
            if (j) cout << ' ';
            cout << c[i][j];
        }
        cout << '\n';
    }
    return 0;
}
