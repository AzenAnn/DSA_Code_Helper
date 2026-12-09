// @ds-problem: 08_sort/P06_counting_sort_hindex
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> c(n);
    for (int i = 0; i < n; i++) {
        cin >> c[i];
    }

    // TODO: 使用计数排序 / 桶统计在 O(n) 时间内求最大 H 指数并输出
    (void)c;
    cout << 0 << '\n';
    return 0;
}
