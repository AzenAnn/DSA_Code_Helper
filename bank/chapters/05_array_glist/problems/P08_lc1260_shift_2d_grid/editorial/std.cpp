#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m, n;
    long long k;
    if (!(cin >> m >> n >> k)) return 0;

    int total = m * n;
    vector<int> flat(total);
    for (int i = 0; i < total; ++i) {
        cin >> flat[i];
    }

    int shift = static_cast<int>(k % total);
    vector<int> ans(total);
    for (int i = 0; i < total; ++i) {
        ans[(i + shift) % total] = flat[i];
    }

    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            if (j) cout << ' ';
            cout << ans[i * n + j];
        }
        cout << '\n';
    }
    return 0;
}
