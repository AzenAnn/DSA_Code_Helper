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
            S[i][j] = S[i - 1][j] + S[i][j - 1] - S[i - 1][j - 1] + val;
        }
    }

    for (int k = 0; k < q; ++k) {
        int r1 = 0, c1 = 0, r2 = 0, c2 = 0;
        cin >> r1 >> c1 >> r2 >> c2;
        long long ans = S[r2][c2] - S[r1 - 1][c2] - S[r2][c1 - 1] + S[r1 - 1][c1 - 1];
        cout << ans << '\n';
    }
    return 0;
}
