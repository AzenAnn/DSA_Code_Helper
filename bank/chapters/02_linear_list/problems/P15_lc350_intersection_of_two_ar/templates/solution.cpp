// @ds-problem: 02_linear_list/P15_lc350_intersection_of_two_ar
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) return 0;
    vector<int> a(n), b(m);
    for (int i = 0; i < n; ++i) cin >> a[i];
    for (int j = 0; j < m; ++j) cin >> b[j];

    // TODO: 求 a 与 b 的多重集交集并升序输出；若交集为空输出 EMPTY
    (void)a;
    (void)b;
    return 0;
}
