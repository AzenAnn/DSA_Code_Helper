#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

static void dfs(int depth, const vector<int> &nums, vector<int> &path, vector<bool> &used) {
    const int n = static_cast<int>(nums.size());
    if (depth == n) {
        for (int i = 0; i < n; ++i) {
            if (i) cout << ' ';
            cout << path[i];
        }
        cout << '\n';
        return;
    }
    for (int i = 0; i < n; ++i) {
        if (!used[i]) {
            used[i] = true;
            path[depth] = nums[i];
            dfs(depth + 1, nums, path, used);
            used[i] = false;
        }
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) cin >> nums[i];

    sort(nums.begin(), nums.end());
    vector<int> path(n);
    vector<bool> used(n, false);
    dfs(0, nums, path, used);
    return 0;
}
