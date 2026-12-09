// @ds-problem: 09_search/P06_rotated_sorted_search
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    int q = 0;
    if (!(cin >> n >> q)) {
        return 0;
    }
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    // TODO:
    // 1. 二分定位数组最小值及其 0-based 下标，输出 "min_val min_idx"
    // 2. 读取 q 次询问 x，二分查找其 0-based 下标（不存在输出 -1）
    while (q--) {
        int x = 0;
        cin >> x;
        (void)x;
    }
    (void)a;
    return 0;
}
