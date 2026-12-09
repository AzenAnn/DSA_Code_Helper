#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }
    vector<int> val(n + 1, 0), lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    for (int i = 0; i < m; ++i) {
        int p = 0, q = 0;
        cin >> p >> q;
        int cur = 1;
        while (cur != 0) {
            if (p < val[cur] && q < val[cur]) {
                cur = lc[cur];
            } else if (p > val[cur] && q > val[cur]) {
                cur = rc[cur];
            } else {
                break;
            }
        }
        cout << val[cur] << '\n';
    }
    return 0;
}
