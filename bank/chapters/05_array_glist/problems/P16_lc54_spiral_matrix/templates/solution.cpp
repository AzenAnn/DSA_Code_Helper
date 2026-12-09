// @ds-problem: 05_array_glist/P16_lc54_spiral_matrix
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
    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            cin >> mat[i][j];
        }
    }

    // TODO: 按顺时针螺旋顺序输出所有元素
    return 0;
}
