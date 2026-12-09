#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0, n = 0;
    if (!(cin >> m >> n)) {
        return 0;
    }
    vector<vector<int>> mat(m, vector<int>(n));
    vector<int> row_min(m, 1000000000);
    vector<int> col_max(n, -1000000000);

    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            cin >> mat[i][j];
            row_min[i] = min(row_min[i], mat[i][j]);
            col_max[j] = max(col_max[j], mat[i][j]);
        }
    }

    vector<int> ans;
    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            if (mat[i][j] == row_min[i] && mat[i][j] == col_max[j]) {
                ans.push_back(mat[i][j]);
            }
        }
    }

    if (ans.empty()) {
        cout << "NONE\n";
    } else {
        sort(ans.begin(), ans.end());
        for (size_t i = 0; i < ans.size(); ++i) {
            if (i > 0) {
                cout << ' ';
            }
            cout << ans[i];
        }
        cout << '\n';
    }
    return 0;
}
