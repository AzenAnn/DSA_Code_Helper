// @ds-problem: 03_stack_queue/P13_lcci_03_01_three_in_one_lcci
#include <iostream>
#include <string>
#include <vector>
using namespace std;

class TripleInOne {
public:
    explicit TripleInOne(int stackSize) : cap(stackSize), data(3 * stackSize, 0) {
        sz[0] = sz[1] = sz[2] = 0;
    }

    void push(int stackNum, int value) {
        // TODO: 若 stackNum 号栈未满，则将 value 压栈
        (void)stackNum;
        (void)value;
    }

    int pop(int stackNum) {
        // TODO: 弹出并返回 stackNum 号栈顶，空栈返回 -1
        (void)stackNum;
        return -1;
    }

    int peek(int stackNum) {
        // TODO: 返回 stackNum 号栈顶，空栈返回 -1
        (void)stackNum;
        return -1;
    }

    bool isEmpty(int stackNum) {
        // TODO: 判断 stackNum 号栈是否为空
        (void)stackNum;
        return true;
    }

private:
    int cap;
    vector<int> data;
    int sz[3];
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int stackSize, q;
    if (!(cin >> stackSize >> q)) return 0;
    TripleInOne st(stackSize);

    while (q--) {
        string op;
        int s;
        cin >> op >> s;
        if (op == "push") {
            int v;
            cin >> v;
            st.push(s, v);
        } else if (op == "pop") {
            cout << st.pop(s) << '\n';
        } else if (op == "peek") {
            cout << st.peek(s) << '\n';
        } else if (op == "isEmpty") {
            cout << (st.isEmpty(s) ? "true" : "false") << '\n';
        }
    }
    return 0;
}
