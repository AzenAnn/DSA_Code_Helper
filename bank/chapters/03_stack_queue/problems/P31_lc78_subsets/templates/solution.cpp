// @ds-problem: 03_stack_queue/P31_lc78_subsets
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    // TODO: 排序后回溯枚举全部 2^n 个子集，空集输出 EMPTY
    (void)a;
    return 0;
}
