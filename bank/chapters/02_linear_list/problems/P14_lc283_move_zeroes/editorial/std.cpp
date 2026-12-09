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
        if (a[fast] != 0) {
            a[slow++] = a[fast];
        }
    }
    while (slow < n) {
        a[slow++] = 0;
    }

    for (int i = 0; i < n; ++i) {
        if (i > 0) cout << ' ';
        cout << a[i];
    }
    cout << '\n';
    return 0;
}
