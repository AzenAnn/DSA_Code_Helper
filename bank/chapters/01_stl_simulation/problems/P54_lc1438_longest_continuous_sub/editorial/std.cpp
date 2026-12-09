#include <algorithm>
#include <iostream>
#include <set>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    int limit = 0;
    if (!(cin >> n >> limit)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    multiset<int> ms;
    int l = 0;
    int ans = 0;
    for (int r = 0; r < n; r++) {
        ms.insert(a[r]);
        while (*ms.rbegin() - *ms.begin() > limit) {
            ms.erase(ms.find(a[l]));
            l++;
        }
        ans = max(ans, r - l + 1);
    }

    cout << ans << '\n';
    return 0;
}
