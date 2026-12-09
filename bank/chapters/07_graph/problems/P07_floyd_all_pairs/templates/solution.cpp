// @ds-problem: 07_graph/P07_floyd_all_pairs
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    long long threshold = 0;
    if (!(cin >> n >> m >> threshold)) {
        return 0;
    }

    // TODO: 读入 m 条无向边（重边取最小权），用 Floyd 求多源最短路，输出阈值内可达城市最少的编号（并列取最大）及数量
    return 0;
}
