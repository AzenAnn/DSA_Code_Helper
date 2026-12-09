#include <algorithm>
#include <iomanip>
#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    int sum = accumulate(a.begin(), a.end(), 0);
    int mn = *min_element(a.begin(), a.end());
    int mx = *max_element(a.begin(), a.end());
    double ans = static_cast<double>(sum - mn - mx) / (n - 2);
    cout << fixed << setprecision(2) << ans << '\n';
    return 0;
}
