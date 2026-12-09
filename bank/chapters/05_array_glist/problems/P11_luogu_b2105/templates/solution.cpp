// @ds-problem: 05_array_glist/P11_luogu_b2105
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
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < m; ++j) cin >> a[i][j];
    for (int i = 0; i < m; ++i)
        for (int j = 0; j < k; ++j) cin >> b[i][j];

    // TODO: 计算矩阵乘积 C = A * B 并输出（n 行 k 列）
    return 0;
}
