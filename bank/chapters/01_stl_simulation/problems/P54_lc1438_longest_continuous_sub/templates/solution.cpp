// @ds-problem: 01_stl_simulation/P54_lc1438_longest_continuous_sub
#include <iostream>
#include <set>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    int limit = 0;
    if (!(cin >> n >> limit)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    // TODO: 使用 multiset（或双单调队列）+ 滑动窗口求最长合法子数组长度
    (void)limit;
    return 0;
}
