// @ds-problem: 02_linear_list/P22_lc707_design_linked_list
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q = 0;
    if (!(cin >> q)) return 0;

    // TODO: 实现支持 get / addAtHead / addAtTail / addAtIndex / deleteAtIndex 的链表
    for (int i = 0; i < q; i++) {
        string op;
        cin >> op;
        if (op == "get" || op == "addAtHead" || op == "addAtTail" || op == "deleteAtIndex") {
            int x = 0;
            cin >> x;
            (void)x;
        } else if (op == "addAtIndex") {
            int idx = 0, val = 0;
            cin >> idx >> val;
            (void)idx;
            (void)val;
        }
    }
    return 0;
}
