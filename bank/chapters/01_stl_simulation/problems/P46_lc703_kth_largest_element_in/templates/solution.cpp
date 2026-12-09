// @ds-problem: 01_stl_simulation/P46_lc703_kth_largest_element_in
#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int k = 0, n = 0, q = 0;
    if (!(cin >> k >> n >> q)) return 0;

    priority_queue<int, vector<int>, greater<int>> pq;
    for (int i = 0; i < n; i++) {
        int x = 0;
        cin >> x;
        // TODO: 维护大小不超过 k 的小根堆
        (void)x;
    }

    for (int i = 0; i < q; i++) {
        int x = 0;
        cin >> x;
        // TODO: 插入 x，保持堆大小不超过 k，并输出当前第 k 大元素
        (void)x;
    }
    (void)k;
    (void)pq;
    return 0;
}
