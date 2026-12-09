#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

static int build(int l, int r, const vector<int>& nums, vector<int>& pre) {
    if (l > r) return 0;
    int mid = l + (r - l) / 2;
    pre.push_back(nums[mid]);
    int hl = build(l, mid - 1, nums, pre);
    int hr = build(mid + 1, r, nums, pre);
    return max(hl, hr) + 1;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }

    if (n == 0) {
        cout << "EMPTY\n0\n";
        return 0;
    }

    vector<int> nums(n);
    for (int i = 0; i < n; ++i) {
        cin >> nums[i];
    }

    vector<int> pre;
    pre.reserve(static_cast<size_t>(n));
    int h = build(0, n - 1, nums, pre);

    for (size_t i = 0; i < pre.size(); ++i) {
        if (i > 0) cout << ' ';
        cout << pre[i];
    }
    cout << "\n" << h << "\n";
    return 0;
}
