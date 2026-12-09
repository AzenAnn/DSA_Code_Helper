// @ds-problem: 07_graph/P01_topo_sort
#include <iostream>
#include <queue>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }

    // TODO: 读入 m 条有向边，使用 Kahn 算法输出合法拓扑序列，若存在环输出 -1
    return 0;
}
