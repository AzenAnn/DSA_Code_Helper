// @ds-problem: 09_search/P05_binary_ans_split_array
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    int m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }
    vector<long long> a(n);
    long long l = 0;
    long long r = 0;
    for (int i = 0; i < n; i++) {
        cin >> a[i];
        l = max(l, a[i]);
        r += a[i];
    }

    auto can_split = [&](long long limit) -> bool {
        int segs = 1;
        long long cur = 0;
        for (long long x : a) {
            if (cur + x > limit) {
                ++segs;
                cur = x;
                if (segs > m) {
                    return false;
                }
            } else {
                cur += x;
            }
        }
        return segs <= m;
    };

    while (l < r) {
        long long mid = l + (r - l) / 2;
        if (can_split(mid)) {
            r = mid;
        } else {
            l = mid + 1;
        }
    }

    cout << l << '\n';
    return 0;
}
