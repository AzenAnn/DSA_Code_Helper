#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m, n;
    if (!(cin >> m >> n)) return 0;

    vector<int> flat(m * n);
    for (int i = 0; i < m * n; ++i) {
        cin >> flat[i];
    }

    for (int j = 0; j < n; ++j) {
        for (int i = 0; i < m; ++i) {
            if (i) cout << ' ';
            cout << flat[i * n + j];
        }
        cout << '\n';
    }
    return 0;
}
