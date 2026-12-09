#include <iostream>
#include <vector>
using namespace std;

static int N, M, fx, fy;
static bool blocked[7][7];
static bool vis[7][7];
static long long ans = 0;
static const int dx[4] = {-1, 1, 0, 0};
static const int dy[4] = {0, 0, -1, 1};

static void dfs(int x, int y) {
    if (x == fx && y == fy) {
        ++ans;
        return;
    }
    for (int d = 0; d < 4; ++d) {
        int nx = x + dx[d];
        int ny = y + dy[d];
        if (nx >= 1 && nx <= N && ny >= 1 && ny <= M && !blocked[nx][ny] && !vis[nx][ny]) {
            vis[nx][ny] = true;
            dfs(nx, ny);
            vis[nx][ny] = false;
        }
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T, sx, sy;
    if (!(cin >> N >> M >> T)) return 0;
    cin >> sx >> sy >> fx >> fy;

    for (int i = 0; i < T; ++i) {
        int x, y;
        cin >> x >> y;
        if (x >= 1 && x <= N && y >= 1 && y <= M) {
            blocked[x][y] = true;
        }
    }

    if (blocked[sx][sy] || blocked[fx][fy]) {
        cout << 0 << '\n';
        return 0;
    }

    vis[sx][sy] = true;
    dfs(sx, sy);
    cout << ans << '\n';
    return 0;
}
