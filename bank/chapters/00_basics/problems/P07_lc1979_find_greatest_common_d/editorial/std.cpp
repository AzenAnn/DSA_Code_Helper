#include <algorithm>
#include <iostream>
#include <numeric>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    int mn = 0, mx = 0;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        cin >> x;
        if (i == 0) {
            mn = mx = x;
        } else {
            mn = min(mn, x);
            mx = max(mx, x);
        }
    }
    cout << std::gcd(mn, mx) << '\n';
    return 0;
}
