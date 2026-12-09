#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    for (int i = 0; i < m; i++) {
        int q = 0;
        cin >> q;
        auto it = lower_bound(a.begin(), a.end(), q);
        int ans = (it != a.end() && *it == q) ? static_cast<int>(it - a.begin()) + 1 : -1;
        if (i > 0) cout << ' ';
        cout << ans;
    }
    cout << '\n';
    return 0;
}
