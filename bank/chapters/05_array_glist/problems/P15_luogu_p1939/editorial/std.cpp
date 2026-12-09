#include <array>
#include <iostream>

using namespace std;

static constexpr long long MOD = 1000000007LL;
using Mat3 = array<array<long long, 3>, 3>;

Mat3 mul3(const Mat3& a, const Mat3& b) {
    Mat3 c{};
    for (int i = 0; i < 3; ++i) {
        for (int k = 0; k < 3; ++k) {
            if (a[i][k] == 0) {
                continue;
            }
            for (int j = 0; j < 3; ++j) {
                c[i][j] = (c[i][j] + a[i][k] * b[k][j]) % MOD;
            }
        }
    }
    return c;
}

long long solve(long long n) {
    if (n <= 3) {
        return 1;
    }
    Mat3 base = {{
        {{1, 0, 1}},
        {{1, 0, 0}},
        {{0, 1, 0}},
    }};
    Mat3 res = {{
        {{1, 0, 0}},
        {{0, 1, 0}},
        {{0, 0, 1}},
    }};
    long long exp = n - 3;
    while (exp > 0) {
        if (exp & 1LL) {
            res = mul3(res, base);
        }
        exp >>= 1;
        if (exp > 0) {
            base = mul3(base, base);
        }
    }
    return (res[0][0] + res[0][1] + res[0][2]) % MOD;
}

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
        cout << solve(n) << '\n';
    }
    return 0;
}
