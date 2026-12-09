#include <algorithm>
#include <iomanip>
#include <iostream>
#include <limits>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0, n = 0;
    if (!(cin >> m >> n)) return 0;
    vector<int> a(m), b(n);
    for (int i = 0; i < m; ++i) cin >> a[i];
    for (int j = 0; j < n; ++j) cin >> b[j];

    if (m > n) {
        swap(a, b);
        swap(m, n);
    }

    const int NEG_INF = numeric_limits<int>::min();
    const int POS_INF = numeric_limits<int>::max();
    int totalLeft = (m + n + 1) / 2;
    int lo = 0, hi = m;
    double ans = 0.0;

    while (lo <= hi) {
        int i = lo + (hi - lo) / 2;
        int j = totalLeft - i;

        int aLeft = (i == 0) ? NEG_INF : a[i - 1];
        int aRight = (i == m) ? POS_INF : a[i];
        int bLeft = (j == 0) ? NEG_INF : b[j - 1];
        int bRight = (j == n) ? POS_INF : b[j];

        if (aLeft <= bRight && bLeft <= aRight) {
            if ((m + n) % 2 == 1) {
                ans = static_cast<double>(max(aLeft, bLeft));
            } else {
                long long s = static_cast<long long>(max(aLeft, bLeft))
                            + static_cast<long long>(min(aRight, bRight));
                ans = static_cast<double>(s) / 2.0;
            }
            break;
        } else if (aLeft > bRight) {
            hi = i - 1;
        } else {
            lo = i + 1;
        }
    }

    cout << fixed << setprecision(5) << ans << '\n';
    return 0;
}
