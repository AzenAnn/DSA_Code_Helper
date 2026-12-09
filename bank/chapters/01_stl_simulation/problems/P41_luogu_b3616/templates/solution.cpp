// @ds-problem: 01_stl_simulation/P41_luogu_b3616
#include <iostream>
#include <queue>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    queue<int> q;

    // TODO: 读入并处理 n 次队列操作（1 x / 2 / 3 / 4）
    for (int i = 0; i < n; i++) {
        int op = 0;
        cin >> op;
        if (op == 1) {
            int x = 0;
            cin >> x;
        }
    }
    (void)q;
    return 0;
}
