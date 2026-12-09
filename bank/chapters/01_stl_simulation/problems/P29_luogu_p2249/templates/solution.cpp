// @ds-problem: 01_stl_simulation/P29_luogu_p2249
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
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }
    vector<int> queries(m);
    for (int i = 0; i < m; i++) {
        cin >> queries[i];
    }

    // TODO: 对每个查询使用 lower_bound 查找第一次出现的 1-based 位置（不存在输出 -1）
    return 0;
}
