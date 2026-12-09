// @ds-problem: 01_stl_simulation/P08_next_perm_mars
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    // TODO: 将排列 a 向后推进 m 次 next_permutation 并输出结果
    (void)m;
    return 0;
}
