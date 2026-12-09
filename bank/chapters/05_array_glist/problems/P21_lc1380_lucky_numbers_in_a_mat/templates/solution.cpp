// @ds-problem: 05_array_glist/P21_lc1380_lucky_numbers_in_a_mat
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
    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            cin >> mat[i][j];
        }
    }

    // TODO: 找出矩阵中所有幸运数（行最小且列最大），不存在则输出 NONE
    return 0;
}
