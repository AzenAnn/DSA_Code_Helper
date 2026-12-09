// @ds-problem: 01_stl_simulation/P50_lc1845_seat_reservation_manag
#include <iostream>
#include <queue>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, q = 0;
    if (!(cin >> n >> q)) return 0;

    // TODO: 使用小根堆维护最小可预约座位并处理 q 次操作
    (void)n;
    for (int i = 0; i < q; i++) {
        string op;
        cin >> op;
        if (op == "reserve") {
            // TODO
        } else {
            int x = 0;
            cin >> x;
            // TODO
        }
    }
    return 0;
}
