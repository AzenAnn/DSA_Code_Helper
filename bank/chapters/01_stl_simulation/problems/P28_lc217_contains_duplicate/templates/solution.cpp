// @ds-problem: 01_stl_simulation/P28_lc217_contains_duplicate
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
    for (int i = 0; i < n; i++) {
        cin >> nums[i];
    }

    // TODO: 判断 nums 中是否存在重复元素，输出 true 或 false
    return 0;
}
