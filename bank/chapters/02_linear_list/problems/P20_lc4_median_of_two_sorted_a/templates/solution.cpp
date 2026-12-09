// @ds-problem: 02_linear_list/P20_lc4_median_of_two_sorted_a
#include <iomanip>
#include <iostream>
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

    // TODO: 使用 O(log(min(m, n))) 二分划分求中位数，保留 5 位小数输出
    (void)a;
    (void)b;
    cout << fixed << setprecision(5);
    return 0;
}
