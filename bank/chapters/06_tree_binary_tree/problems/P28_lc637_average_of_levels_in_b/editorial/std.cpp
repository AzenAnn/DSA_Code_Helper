#include <iomanip>
#include <iostream>
#include <queue>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<long long> val(n + 1, 0);
    vector<int> lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    queue<int> q;
    q.push(1);
    vector<double> ans;
    while (!q.empty()) {
        int sz = static_cast<int>(q.size());
        long long sum = 0;
        for (int i = 0; i < sz; ++i) {
            int u = q.front();
            q.pop();
            sum += val[u];
            if (lc[u] != 0) q.push(lc[u]);
            if (rc[u] != 0) q.push(rc[u]);
        }
        ans.push_back(static_cast<double>(sum) / static_cast<double>(sz));
    }

    cout << fixed << setprecision(5);
    for (size_t i = 0; i < ans.size(); ++i) {
        if (i > 0) cout << ' ';
        cout << ans[i];
    }
    cout << '\n';
    return 0;
}
