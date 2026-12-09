// @ds-problem: 09_search/P04_binary_ans_cut_trees
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    long long m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }
    vector<long long> h(n);
    long long max_h = 0;
    for (int i = 0; i < n; i++) {
        cin >> h[i];
        max_h = max(max_h, h[i]);
    }

    auto can_cut = [&](long long height) -> bool {
        long long wood = 0;
        for (long long x : h) {
            if (x > height) {
                wood += x - height;
                if (wood >= m) {
                    return true;
                }
            }
        }
        return wood >= m;
    };

    long long l = 0;
    long long r = max_h;
    while (l < r) {
        long long mid = l + (r - l + 1) / 2;
        if (can_cut(mid)) {
            l = mid;
        } else {
            r = mid - 1;
        }
    }

    cout << l << '\n';
    return 0;
}
