// @ds-problem: 01_stl_simulation/P16_lc27_remove_element
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, val = 0;
    if (!(cin >> n >> val)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) {
        cin >> nums[i];
    }

    // TODO: 移除所有等于 val 的元素，输出剩余元素个数 k 及按原相对顺序排列的剩余元素
    (void)val;
    (void)nums;
    return 0;
}
