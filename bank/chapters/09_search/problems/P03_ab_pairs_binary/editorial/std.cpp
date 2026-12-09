// @ds-problem: 09_search/P03_ab_pairs_binary
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    long long c = 0;
    if (!(cin >> n >> c)) {
        return 0;
    }
    vector<long long> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    sort(a.begin(), a.end());

    long long ans = 0;
    for (int i = 0; i < n; i++) {
        long long target = a[i] + c;
        auto lb = lower_bound(a.begin(), a.end(), target);
        auto ub = upper_bound(a.begin(), a.end(), target);
        ans += static_cast<long long>(ub - lb);
    }

    cout << ans << '\n';
    return 0;
}
