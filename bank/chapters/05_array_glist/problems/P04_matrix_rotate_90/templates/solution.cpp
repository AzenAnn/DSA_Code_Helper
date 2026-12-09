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

    // TODO: 输出矩阵 A 顺时针旋转 90 度后的 m x n 矩阵
    (void)A;
    return 0;
}
