#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m, n, r, c;
    if (!(cin >> m >> n >> r >> c)) return 0;

    int total = m * n;
    vector<int> flat(total);
    for (int i = 0; i < total; ++i) {
        cin >> flat[i];
    }

    int outR = (total == r * c) ? r : m;
    int outC = (total == r * c) ? c : n;

    for (int i = 0; i < outR; ++i) {
        for (int j = 0; j < outC; ++j) {
            if (j) cout << ' ';
            cout << flat[i * outC + j];
        }
        cout << '\n';
    }
    return 0;
}
