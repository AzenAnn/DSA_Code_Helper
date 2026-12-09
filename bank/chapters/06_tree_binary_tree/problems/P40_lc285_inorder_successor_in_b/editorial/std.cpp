#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    int p = 0;
    if (!(cin >> n >> p)) {
        return 0;
    }

    vector<int> val(n + 1), lc(n + 1), rc(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    int cur = 1;
    int ans = 0;
    while (cur != 0) {
        if (val[cur] > p) {
            ans = cur;
            cur = lc[cur];
        } else {
            cur = rc[cur];
        }
    }

    if (ans == 0) {
        cout << "NONE\n";
    } else {
        cout << val[ans] << "\n";
    }
    return 0;
}
