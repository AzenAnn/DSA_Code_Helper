// @ds-problem: 07_graph/P06_mst_prim_dense
#include <iostream>
#include <limits>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }

    // TODO: 读入 n x n 对称邻接矩阵（-1 表示无边），使用 Prim 算法求 MST 总权值，不连通输出 -1
    return 0;
}
