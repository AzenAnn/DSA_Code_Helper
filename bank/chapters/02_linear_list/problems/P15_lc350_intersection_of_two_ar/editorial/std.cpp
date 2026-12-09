#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) return 0;
    vector<int> a(n), b(m);
    for (int i = 0; i < n; ++i) cin >> a[i];
    for (int j = 0; j < m; ++j) cin >> b[j];

    sort(a.begin(), a.end());
    sort(b.begin(), b.end());

    vector<int> res;
    res.reserve(static_cast<size_t>(min(n, m)));
    int i = 0, j = 0;
    while (i < n && j < m) {
        if (a[i] < b[j]) {
            ++i;
        } else if (a[i] > b[j]) {
            ++j;
        } else {
            res.push_back(a[i]);
            ++i;
            ++j;
        }
    }

    if (res.empty()) {
        cout << "EMPTY\n";
    } else {
        for (size_t k = 0; k < res.size(); ++k) {
            if (k > 0) cout << ' ';
            cout << res[k];
        }
        cout << '\n';
    }
    return 0;
}
