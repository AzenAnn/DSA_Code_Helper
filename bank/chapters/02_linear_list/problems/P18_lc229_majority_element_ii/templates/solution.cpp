// @ds-problem: 02_linear_list/P18_lc229_majority_element_ii
#include <algorithm>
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

    // TODO: 找出所有出现次数严格大于 n/3 的元素并升序输出；若不存在输出 NONE
    (void)nums;
    return 0;
}
