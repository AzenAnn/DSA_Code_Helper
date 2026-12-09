// @ds-problem: 03_stack_queue/P35_luogu_b3625
#include <iostream>
#include <queue>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    if (!(cin >> n >> m)) return 0;
    vector<string> grid(n);
    for (int i = 0; i < n; ++i) cin >> grid[i];

    // TODO: 使用 BFS 或 DFS 判断能否从 (0, 0) 到达 (n-1, m-1)，输出 Yes 或 No
    (void)grid;
    return 0;
}
