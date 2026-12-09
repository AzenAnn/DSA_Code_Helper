// @ds-problem: 09_search/P09_lc704_binary_search
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, target = 0;
    if (!(cin >> n >> target)) {
        return 0;
    }
    vector<int> nums(n);
    for (int i = 0; i < n; i++) {
        cin >> nums[i];
    }

    // TODO: 使用折半查找搜索 target，输出 0-based 下标（不存在输出 -1）
    (void)nums;
    (void)target;

    return 0;
}
