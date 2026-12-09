// @ds-problem: 03_stack_queue/P36_luogu_p1605
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int N, M, T;
    if (!(cin >> N >> M >> T)) return 0;
    int sx, sy, fx, fy;
    cin >> sx >> sy >> fx >> fy;

    vector<vector<bool>> blocked(N + 1, vector<bool>(M + 1, false));
    for (int i = 0; i < T; ++i) {
        int x, y;
        cin >> x >> y;
        if (x >= 1 && x <= N && y >= 1 && y <= M) blocked[x][y] = true;
    }

    // TODO: 使用 DFS 回溯统计从 (sx, sy) 到 (fx, fy) 的简单路径总数
    (void)sx;
    (void)sy;
    (void)fx;
    (void)fy;
    (void)blocked;
    return 0;
}
