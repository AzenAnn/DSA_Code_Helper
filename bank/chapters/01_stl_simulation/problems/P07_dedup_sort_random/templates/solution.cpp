// @ds-problem: 01_stl_simulation/P07_dedup_sort_random
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
    }

    // TODO: 使用 sort + unique + erase 对 a 排序并去重，然后输出个数与结果
    (void)a;

    cout << 0 << "\n\n";
    return 0;
}
