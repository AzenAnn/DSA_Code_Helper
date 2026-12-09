// @ds-problem: 01_stl_simulation/P36_lc215_kth_largest_element_in
#include <algorithm>
#include <functional>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) {
        cin >> nums[i];
    }

    // TODO: 求出数组中的第 k 个最大元素并输出
    (void)k;
    return 0;
}
