// @ds-problem: 01_stl_simulation/P42_lc641_design_circular_deque
#include <deque>
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int k = 0, q = 0;
    if (!(cin >> k >> q)) return 0;

    // TODO: 实现容量为 k 的循环双端队列并处理 q 条操作指令
    for (int i = 0; i < q; i++) {
        string op;
        cin >> op;
        if (op == "insertFront" || op == "insertLast") {
            int x = 0;
            cin >> x;
        }
    }
    (void)k;
    return 0;
}
