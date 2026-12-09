// @ds-problem: 08_sort/P06_counting_sort_hindex
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> cnt(n + 1, 0);
    for (int i = 0; i < n; i++) {
        int x = 0;
        cin >> x;
        int bucket = min(x, n);
        if (bucket < 0) {
            bucket = 0;
        }
        ++cnt[bucket];
    }

    int total = 0;
    int ans = 0;
    for (int h = n; h >= 0; h--) {
        total += cnt[h];
        if (total >= h) {
            ans = h;
            break;
        }
    }

    cout << ans << '\n';
    return 0;
}
