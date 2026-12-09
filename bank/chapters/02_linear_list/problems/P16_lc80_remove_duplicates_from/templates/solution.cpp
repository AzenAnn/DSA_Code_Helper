// @ds-problem: 02_linear_list/P16_lc80_remove_duplicates_from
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

    // TODO: 原地去重使每个元素最多出现 2 次，先输出新长度 k，再输出前 k 个元素
    (void)nums;
    return 0;
}
