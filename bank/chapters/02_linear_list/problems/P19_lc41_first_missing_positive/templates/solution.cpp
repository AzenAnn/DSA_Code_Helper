// @ds-problem: 02_linear_list/P19_lc41_first_missing_positive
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

    // TODO: 使用原地置换在 O(n) 时间 O(1) 额外空间内找出未出现的最小正整数
    (void)nums;
    return 0;
}
