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

    int slow = 0;
    for (int fast = 0; fast < n; ++fast) {
        if (slow < 2 || a[fast] != a[slow - 2]) {
            a[slow++] = a[fast];
        }
    }

    cout << slow << '\n';
    for (int i = 0; i < slow; ++i) {
        if (i > 0) cout << ' ';
        cout << a[i];
    }
    cout << '\n';
    return 0;
}
