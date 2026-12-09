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

    auto left = lower_bound(nums.begin(), nums.end(), target);
    if (left == nums.end() || *left != target) {
        cout << "-1 -1\n";
    } else {
        auto right = upper_bound(nums.begin(), nums.end(), target);
        cout << (left - nums.begin()) << ' ' << (right - nums.begin() - 1) << '\n';
    }
    return 0;
}
