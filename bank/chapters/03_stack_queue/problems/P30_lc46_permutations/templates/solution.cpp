// @ds-problem: 03_stack_queue/P30_lc46_permutations
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

vector<vector<int>> permute(vector<int> nums) {
    // TODO: 返回 nums 按字典序从小到大排列的所有全排列
    (void)nums;
    return {};
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) cin >> nums[i];

    vector<vector<int>> res = permute(nums);
    for (const auto &row : res) {
        for (int i = 0; i < n; ++i) {
            if (i) cout << ' ';
            cout << row[i];
        }
        cout << '\n';
    }
    return 0;
}
