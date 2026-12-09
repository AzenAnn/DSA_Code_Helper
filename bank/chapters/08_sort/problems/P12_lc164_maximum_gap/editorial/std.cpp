#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// LSD 基数排序（以 2^10 = 1024 为基数，最多 3 趟覆盖 [0, 10^9]）
static void radix_sort(vector<int>& a) {
    const int n = static_cast<int>(a.size());
    const int BASE = 1024;
    const int MASK = BASE - 1;
    vector<int> buf(n);
    vector<int> cnt(BASE);

    for (int shift = 0; shift < 30; shift += 10) {
        fill(cnt.begin(), cnt.end(), 0);
        for (int x : a) {
            cnt[(x >> shift) & MASK]++;
        }
        for (int i = 1; i < BASE; i++) {
            cnt[i] += cnt[i - 1];
        }
        for (int i = n - 1; i >= 0; i--) {
            int d = (a[i] >> shift) & MASK;
            buf[--cnt[d]] = a[i];
        }
        a.swap(buf);
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> nums(n);
    for (int i = 0; i < n; i++) {
        cin >> nums[i];
    }
    if (n < 2) {
        cout << 0 << '\n';
        return 0;
    }

    radix_sort(nums);

    int ans = 0;
    for (int i = 1; i < n; i++) {
        ans = max(ans, nums[i] - nums[i - 1]);
    }
    cout << ans << '\n';
    return 0;
}
