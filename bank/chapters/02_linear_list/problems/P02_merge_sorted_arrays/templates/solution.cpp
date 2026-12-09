// @ds-problem: 02_linear_list/P02_merge_sorted_arrays
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    if (!(cin >> m)) return 0;
    vector<int> b(m);
    for (int j = 0; j < m; j++) cin >> b[j];

    // TODO: 使用双指针 O(n + m) 合并 a 和 b；均为空表时输出 EMPTY
    (void)a;
    (void)b;
    return 0;
}
