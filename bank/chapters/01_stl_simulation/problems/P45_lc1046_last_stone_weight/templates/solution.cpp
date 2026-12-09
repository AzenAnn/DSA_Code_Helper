// @ds-problem: 01_stl_simulation/P45_lc1046_last_stone_weight
#include <iostream>
#include <queue>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    priority_queue<int> pq;
    for (int i = 0; i < n; i++) {
        int x = 0;
        cin >> x;
        pq.push(x);
    }

    // TODO: 反复弹出最重的两块石头相撞，若差值大于 0 则放回堆中，最后输出剩余重量或 0
    return 0;
}
