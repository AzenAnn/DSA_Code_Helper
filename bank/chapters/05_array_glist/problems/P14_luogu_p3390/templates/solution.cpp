// @ds-problem: 05_array_glist/P14_luogu_p3390
#include <iostream>
#include <vector>

using namespace std;

static constexpr long long MOD = 1000000007LL;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    long long k = 0;
    if (!(cin >> n >> k)) {
        return 0;
    }
    vector<vector<long long>> a(n, vector<long long>(n));
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            cin >> a[i][j];
        }
    }

    // TODO: 计算 A^k mod MOD 并输出
    (void)MOD;
    return 0;
}
