// @ds-problem: 01_stl_simulation/P37_lc1636_sort_array_by_increasi
#include <algorithm>
#include <iostream>
#include <unordered_map>
#include <utility>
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

    // TODO: 统计频率并按“频率升序、同频数值降序”排序输出
    return 0;
}
