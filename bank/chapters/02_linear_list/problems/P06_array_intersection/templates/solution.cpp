// @ds-problem: 02_linear_list/P06_array_intersection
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
    for (int i = 0; i < n; i++) cin >> a[i];
    for (int j = 0; j < m; j++) cin >> b[j];

    // TODO: 求数组 a 和 b 的去重升序交集；无交集时输出 EMPTY
    (void)a;
    (void)b;
    return 0;
}
