#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0, n = 0;
    if (!(cin >> m >> n)) return 0;
    vector<long long> a(m + 1);
    for (int i = 1; i <= m; i++) cin >> a[i];
    vector<int> u(n + 1);
    for (int j = 1; j <= n; j++) cin >> u[j];

    priority_queue<long long> lo; // 大根堆：保存当前最小的 (j - 1) 个数
    priority_queue<long long, vector<long long>, greater<long long>> hi; // 小根堆：保存其余数

    int added = 0;
    for (int j = 1; j <= n; j++) {
        while (added < u[j]) {
            added++;
            lo.push(a[added]);
            hi.push(lo.top());
            lo.pop();
        }
        long long ans = hi.top();
        cout << ans << '\n';
        lo.push(ans);
        hi.pop();
    }
    return 0;
}
