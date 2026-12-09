// @ds-problem: 00_basics/P07_lc1979_find_greatest_common_d
#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) {
        cin >> nums[i];
    }

    // TODO: 找出数组最小值与最大值，并输出它们的最大公约数
    (void)nums;
    return 0;
}
