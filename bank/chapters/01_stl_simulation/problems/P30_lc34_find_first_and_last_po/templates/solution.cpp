// @ds-problem: 01_stl_simulation/P30_lc34_find_first_and_last_po
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, target = 0;
    if (!(cin >> n >> target)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) {
        cin >> nums[i];
    }

    // TODO: 使用 lower_bound 与 upper_bound 查找 target 的首尾 0-based 下标
    return 0;
}
