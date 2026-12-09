#include <iostream>
#include <numeric>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    long long x0 = 0, y0 = 0;
    if (!(cin >> x0 >> y0)) return 0;

    if (y0 % x0 != 0) {
        cout << 0 << '\n';
        return 0;
    }

    long long k = y0 / x0;
    long long ans = 0;
    for (long long a = 1; a * a <= k; ++a) {
        if (k % a == 0) {
            long long b = k / a;
            if (std::gcd(a, b) == 1) {
                ans += (a == b ? 1 : 2);
            }
        }
    }
    cout << ans << '\n';
    return 0;
}
