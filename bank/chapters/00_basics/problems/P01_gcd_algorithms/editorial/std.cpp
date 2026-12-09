// @ds-problem: 00_basics/P01_gcd_algorithms
#include <iostream>
using namespace std;

long long calcGcd(long long a, long long b) {
    while (b != 0) {
        long long r = a % b;
        a = b;
        b = r;
    }
    return a;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) return 0;
    while (T--) {
        long long a, b;
        cin >> a >> b;
        long long g = calcGcd(a, b);
        long long l = a / g * b;
        cout << g << ' ' << l << '\n';
    }
    return 0;
}
