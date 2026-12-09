#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    for (int i = 0; i < n; ++i) {
        while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] != a[i]) {
            swap(a[i], a[a[i] - 1]);
        }
    }

    for (int i = 0; i < n; ++i) {
        if (a[i] != i + 1) {
            cout << i + 1 << '\n';
            return 0;
        }
    }
    cout << n + 1 << '\n';
    return 0;
}
