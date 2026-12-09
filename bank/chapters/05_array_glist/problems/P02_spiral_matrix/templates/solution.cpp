// @ds-problem: 05_array_glist/P02_spiral_matrix
#include <iostream>
#include <vector>
using namespace std;

vector<int> spiralOrder(const vector<vector<int>> &a) {
    // TODO: 维护四条边界 top, bottom, left, right 顺时针螺旋遍历
    (void)a;
    return {};
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m, n;
    if (!(cin >> m >> n)) return 0;
    vector<vector<int>> a(m, vector<int>(n));
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) {
            cin >> a[i][j];
        }
    }

    vector<int> res = spiralOrder(a);
    for (size_t i = 0; i < res.size(); i++) {
        cout << res[i] << (i + 1 < res.size() ? ' ' : '\n');
    }
    return 0;
}
