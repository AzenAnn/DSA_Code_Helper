// @ds-problem: 07_graph/P24_lc743_network_delay_time
#include <algorithm>
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0, k = 0;
    if (!(cin >> n >> m >> k)) {
        return 0;
    }

    // TODO: 从源点 k 运行 Dijkstra 求到所有点的最短路，取最大值，存在不可达点则输出 -1
    return 0;
}
