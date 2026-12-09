// @ds-problem: 01_stl_simulation/P17_lc26_remove_duplicates_from
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) {
        cin >> nums[i];
    }

    // TODO: 删除有序数组中的重复项，输出唯一元素个数 k 及去重后的序列
    (void)nums;
    return 0;
}
