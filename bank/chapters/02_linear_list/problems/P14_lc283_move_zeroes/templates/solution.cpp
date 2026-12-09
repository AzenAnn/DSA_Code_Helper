// @ds-problem: 02_linear_list/P14_lc283_move_zeroes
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

    // TODO: 使用快慢双指针原地将所有 0 移到末尾并保持非零元素相对顺序
    (void)nums;
    return 0;
}
