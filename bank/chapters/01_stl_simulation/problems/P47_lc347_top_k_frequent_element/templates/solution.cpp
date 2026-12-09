// @ds-problem: 01_stl_simulation/P47_lc347_top_k_frequent_element
#include <iostream>
#include <queue>
#include <unordered_map>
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

    // TODO: 统计频次并输出前 k 个高频元素（频次降序，数值升序）
    (void)k;
    return 0;
}
