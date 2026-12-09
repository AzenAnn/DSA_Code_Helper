// @ds-problem: 03_stack_queue/P03_maze_shortest_bfs
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int R, C;
    if (!(cin >> R >> C)) return 0;
    int sx, sy, ex, ey;
    cin >> sx >> sy >> ex >> ey;
    vector<vector<int>> grid(R, vector<int>(C));
    for (int i = 0; i < R; i++) {
        for (int j = 0; j < C; j++) {
            cin >> grid[i][j];
        }
    }

    // TODO: 使用队列进行 BFS 求解从 (sx, sy) 到 (ex, ey) 的最少步数
    (void)sx;
    (void)sy;
    (void)ex;
    (void)ey;
    cout << -1 << '\n';
    return 0;
}
