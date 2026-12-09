#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<vector<int>> a(n, vector<int>(n));
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            cin >> a[i][j];
        }
    }

    int best = a[0][0];
    vector<int> col_sum(n, 0);
    for (int top = 0; top < n; ++top) {
        fill(col_sum.begin(), col_sum.end(), 0);
        for (int bottom = top; bottom < n; ++bottom) {
            for (int c = 0; c < n; ++c) {
                col_sum[c] += a[bottom][c];
            }
            int cur = col_sum[0];
            best = max(best, cur);
            for (int c = 1; c < n; ++c) {
                cur = max(col_sum[c], cur + col_sum[c]);
                best = max(best, cur);
            }
        }
    }

    cout << best << '\n';
    return 0;
}
