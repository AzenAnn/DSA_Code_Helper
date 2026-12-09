// @ds-problem: 05_array_glist/P05_prefix_sum_2d
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0, q = 0;
    if (!(cin >> n >> m >> q)) return 0;

    vector<vector<long long>> S(n + 1, vector<long long>(m + 1, 0));
    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= m; ++j) {
            long long val = 0;
            cin >> val;
            // TODO: 递推计算二维前缀和 S[i][j]
            (void)val;
        }
    }

    for (int k = 0; k < q; ++k) {
        int r1 = 0, c1 = 0, r2 = 0, c2 = 0;
        cin >> r1 >> c1 >> r2 >> c2;
        // TODO: O(1) 输出子矩阵 (r1, c1) ~ (r2, c2) 的和
        (void)r1;
        (void)c1;
        (void)r2;
        (void)c2;
    }
    (void)S;
    return 0;
}
