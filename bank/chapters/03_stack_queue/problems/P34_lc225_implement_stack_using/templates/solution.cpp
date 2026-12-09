// @ds-problem: 03_stack_queue/P34_lc225_implement_stack_using
#include <iostream>
#include <queue>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q;
    if (!(cin >> q)) return 0;

    // TODO: 使用 queue 实现 LIFO 栈并处理 q 条操作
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
