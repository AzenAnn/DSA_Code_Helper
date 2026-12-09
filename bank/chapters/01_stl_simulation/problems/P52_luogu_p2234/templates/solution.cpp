// @ds-problem: 01_stl_simulation/P52_luogu_p2234
#include <algorithm>
#include <iostream>
#include <set>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;

    // TODO: 用 set 与 lower_bound 维护前驱/后继，计算最小波动值总和
    for (int i = 0; i < n; i++) {
        long long x = 0;
        cin >> x;
        (void)x;
    }
    return 0;
}
