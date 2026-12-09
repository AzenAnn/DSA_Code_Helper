// @ds-problem: 01_stl_simulation/P56_lc480_sliding_window_median
#include <iomanip>
#include <iostream>
#include <set>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) return 0;
    vector<long long> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    // TODO: 维护每个长度为 k 的滑动窗口中位数并保留 1 位小数输出
    (void)k;
    return 0;
}
