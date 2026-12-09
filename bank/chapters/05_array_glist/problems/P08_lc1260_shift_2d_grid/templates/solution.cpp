// @ds-problem: 05_array_glist/P08_lc1260_shift_2d_grid
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m, n;
    long long k;
    if (!(cin >> m >> n >> k)) return 0;
    vector<vector<int>> grid(m, vector<int>(n));
    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            cin >> grid[i][j];
        }
    }

    // TODO: 计算迁移 k 次后的网格并输出
    return 0;
}
