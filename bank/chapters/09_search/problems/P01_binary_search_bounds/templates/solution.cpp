// @ds-problem: 09_search/P01_binary_search_bounds
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, q = 0;
    if (!(cin >> n >> q)) {
        return 0;
    }
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    // TODO: 读取 q 次询问 x，使用二分查找输出 first_idx last_idx count（不存在输出 -1 -1 0）
    while (q--) {
        int x = 0;
        cin >> x;
        (void)x;
    }

    return 0;
}
