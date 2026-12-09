// @ds-problem: 08_sort/P12_lc164_maximum_gap
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> nums(n);
    for (int i = 0; i < n; i++) {
        cin >> nums[i];
    }

    // TODO: 使用基数排序或桶排序在线性时间内求排序后相邻元素的最大间距并输出
    (void)nums;

    return 0;
}
