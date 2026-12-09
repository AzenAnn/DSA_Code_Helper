// @ds-problem: 07_graph/P10_food_chain_dag_dp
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

    // TODO: 读入 DAG，用拓扑排序 + DP 统计所有入度为 0 到出度为 0 的路径总数（mod 80112002）
    return 0;
}
