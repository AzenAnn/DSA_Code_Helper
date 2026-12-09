// @ds-problem: 07_graph/P03_dijkstra_shortest
#include <climits>
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0, s = 0;
    if (!(cin >> n >> m >> s)) {
        return 0;
    }

    // TODO: 读入有向图，使用堆优化 Dijkstra 计算从 s 到 1..n 的最短路径长度，不可达输出 -1
    return 0;
}
