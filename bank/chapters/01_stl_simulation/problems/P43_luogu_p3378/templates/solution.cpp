// @ds-problem: 01_stl_simulation/P43_luogu_p3378
#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    priority_queue<int, vector<int>, greater<int>> pq;

    // TODO: 读入并处理 n 次小根堆操作（1 x / 2 / 3）
    for (int i = 0; i < n; i++) {
        int op = 0;
        cin >> op;
        if (op == 1) {
            int x = 0;
            cin >> x;
        }
    }
    (void)pq;
    return 0;
}
