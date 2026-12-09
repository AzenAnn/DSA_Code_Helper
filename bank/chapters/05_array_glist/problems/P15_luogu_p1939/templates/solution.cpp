// @ds-problem: 05_array_glist/P15_luogu_p1939
#include <array>
#include <iostream>

using namespace std;

static constexpr long long MOD = 1000000007LL;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) {
        return 0;
    }
    while (T--) {
        long long n = 0;
        cin >> n;
        // TODO: 用 3x3 矩阵快速幂计算 a_n mod MOD 并输出
        (void)n;
    }
    (void)MOD;
    return 0;
}
