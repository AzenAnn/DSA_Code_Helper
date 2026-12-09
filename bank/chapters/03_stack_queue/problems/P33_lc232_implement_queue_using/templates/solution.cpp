// @ds-problem: 03_stack_queue/P33_lc232_implement_queue_using
#include <iostream>
#include <stack>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q;
    if (!(cin >> q)) return 0;

    // TODO: 使用两个 stack 实现 FIFO 队列并处理 q 条操作
    string op;
    for (int i = 0; i < q; ++i) {
        cin >> op;
        if (op == "push") {
            int x;
            cin >> x;
            (void)x;
        }
    }
    return 0;
}
