#include <iostream>
#include <vector>

using namespace std;

static void buildPre(int l, int r, const vector<vector<int>>& root, vector<int>& pre) {
    if (l > r) return;
    int k = root[l][r];
    pre.push_back(k);
    buildPre(l, k - 1, root, pre);
    buildPre(k + 1, r, root, pre);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }

    vector<long long> d(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> d[i];
    }

    vector<vector<long long>> dp(n + 2, vector<long long>(n + 2, 1));
    vector<vector<int>> root(n + 2, vector<int>(n + 2, 0));

    for (int i = 1; i <= n; ++i) {
        dp[i][i] = d[i];
        root[i][i] = i;
    }

    for (int len = 2; len <= n; ++len) {
        for (int l = 1; l + len - 1 <= n; ++l) {
            int r = l + len - 1;
            dp[l][r] = -1;
            for (int k = l; k <= r; ++k) {
                long long leftVal = (k == l) ? 1LL : dp[l][k - 1];
                long long rightVal = (k == r) ? 1LL : dp[k + 1][r];
                long long cand = leftVal * rightVal + d[k];
                if (cand > dp[l][r]) {
                    dp[l][r] = cand;
                    root[l][r] = k;
                }
            }
        }
    }

    vector<int> pre;
    pre.reserve(static_cast<size_t>(n));
    buildPre(1, n, root, pre);

    cout << dp[1][n] << "\n";
    for (size_t i = 0; i < pre.size(); ++i) {
        if (i > 0) cout << ' ';
        cout << pre[i];
    }
    cout << "\n";
    return 0;
}
