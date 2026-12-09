#include <algorithm>
#include <climits>
#include <iostream>
#include <iterator>
#include <set>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;

    set<long long> s;
    long long ans = 0;
    for (int i = 0; i < n; i++) {
        long long x = 0;
        cin >> x;
        if (i == 0) {
            ans += x;
        } else {
            auto it = s.lower_bound(x);
            long long best = LLONG_MAX;
            if (it != s.end()) {
                best = min(best, *it - x);
            }
            if (it != s.begin()) {
                best = min(best, x - *prev(it));
            }
            ans += best;
        }
        s.insert(x);
    }

    cout << ans << '\n';
    return 0;
}
