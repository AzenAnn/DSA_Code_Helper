// @ds-problem: 01_stl_simulation/P53_luogu_p1801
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

    // TODO: 模拟 ADD 与 GET 操作并输出每次 GET 的第 j 小元素
    return 0;
}
