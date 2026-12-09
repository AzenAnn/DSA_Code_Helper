// @ds-problem: 07_graph/P05_bipartite_check
#include <iostream>
#include <queue>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) {
        return 0;
    }

    while (T--) {
        int n = 0, m = 0;
        cin >> n >> m;
        // TODO: 读入 m 条无向边，使用 BFS 黑白染色判断是否为二分图，输出 YES 或 NO
    }
    return 0;
}
