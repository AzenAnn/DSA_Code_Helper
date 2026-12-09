// @ds-problem: 07_graph/P02_mst_kruskal
#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

struct Edge {
    int u;
    int v;
    int w;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }

    // TODO: 读入 m 条无向边，使用 Kruskal + 并查集求 MST 最小总权值，不连通输出 -1
    return 0;
}
