// @ds-problem: 01_stl_simulation/P35_luogu_p1923
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    // TODO: 求出第 k 小的数（最小为第 0 小）并输出
    (void)k;
    return 0;
}
