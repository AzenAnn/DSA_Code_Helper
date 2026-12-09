// @ds-problem: 07_graph/P09_critical_path_chores
#include <algorithm>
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

    // TODO: 读入任务耗时 t[1..n] 与 m 条依赖边 u -> v，用拓扑排序 + DAG DP 求最短总工期
    return 0;
}
