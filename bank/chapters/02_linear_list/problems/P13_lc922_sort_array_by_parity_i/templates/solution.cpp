// @ds-problem: 02_linear_list/P13_lc922_sort_array_by_parity_i
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) cin >> nums[i];

    // TODO: 使用交替双指针原地将偶数放到偶数下标、奇数放到奇数下标
    (void)nums;
    return 0;
}
