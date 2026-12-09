// @ds-problem: 01_stl_simulation/P31_lc35_search_insert_position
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

    // TODO: 使用 lower_bound 或二分查找求目标值索引或插入位置
    return 0;
}
