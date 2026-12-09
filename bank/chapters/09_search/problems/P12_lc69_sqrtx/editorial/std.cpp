#include <iostream>
using namespace std;

static long long int_sqrt(long long x) {
    long long l = 0, r = x, ans = 0;
    while (l <= r) {
        long long mid = l + (r - l) / 2;
        if (mid <= 46340 && mid * mid <= x) {
            ans = mid;
            l = mid + 1;
        } else {
            r = mid - 1;
        }
    }
    return ans;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) {
        return 0;
    }
    while (T--) {
        long long x = 0;
        cin >> x;
        cout << int_sqrt(x) << '\n';
    }
    return 0;
}
