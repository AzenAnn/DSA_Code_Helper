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
    vector<int> salary(n);
    for (int i = 0; i < n; i++) {
        cin >> salary[i];
    }

    long long sum = accumulate(salary.begin(), salary.end(), 0LL);
    int mn = *min_element(salary.begin(), salary.end());
    int mx = *max_element(salary.begin(), salary.end());
    double ans = static_cast<double>(sum - mn - mx) / (n - 2);
    cout << fixed << setprecision(5) << ans << '\n';
    return 0;
}
