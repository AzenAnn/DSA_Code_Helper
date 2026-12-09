#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    long long k = 0;
    if (!(cin >> n >> k)) {
        return 0;
    }
    vector<long long> L(n);
    long long max_len = 0;
    for (int i = 0; i < n; i++) {
        cin >> L[i];
        max_len = max(max_len, L[i]);
    }

    long long l = 1, r = max_len, ans = 0;
    while (l <= r) {
        long long mid = l + (r - l) / 2;
        long long cnt = 0;
        for (long long x : L) {
            cnt += x / mid;
            if (cnt >= k) {
                break;
            }
        }
        if (cnt >= k) {
            ans = mid;
            l = mid + 1;
        } else {
            r = mid - 1;
        }
    }

    cout << ans << '\n';
    return 0;
}
