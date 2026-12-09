// @ds-problem: 00_basics/P01_gcd_algorithms
#include <iostream>
using namespace std;

long long calcGcd(long long a, long long b) {
    // TODO: 实现欧几里得算法求最大公约数
    (void)a;
    (void)b;
    return 1;
}

long long calcLcm(long long a, long long b) {
    // TODO: 先除后乘计算最小公倍数，防止溢出
    (void)a;
    (void)b;
    return 1;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) return 0;
    while (T--) {
        long long a, b;
        cin >> a >> b;
        cout << calcGcd(a, b) << ' ' << calcLcm(a, b) << '\n';
    }
    return 0;
}
