// @ds-problem: 05_array_glist/P07_lc566_reshape_the_matrix
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m, n, r, c;
    if (!(cin >> m >> n >> r >> c)) return 0;
    vector<vector<int>> mat(m, vector<int>(n));
    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            cin >> mat[i][j];
        }
    }

    // TODO: 若 m * n == r * c 则输出重塑后的 r x c 矩阵，否则输出原矩阵
    return 0;
}
