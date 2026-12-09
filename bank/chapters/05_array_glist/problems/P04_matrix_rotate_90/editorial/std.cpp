// @ds-problem: 05_array_glist/P04_matrix_rotate_90
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) return 0;

    vector<vector<int>> A(n, vector<int>(m));
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < m; ++j) {
            cin >> A[i][j];
        }
    }

    // 顺时针旋转 90 度：新矩阵 B(m x n) 满足 B[r][c] = A[n - 1 - c][r]
    for (int r = 0; r < m; ++r) {
        for (int c = 0; c < n; ++c) {
            if (c > 0) cout << ' ';
            cout << A[n - 1 - c][r];
        }
        cout << '\n';
    }
    return 0;
}
