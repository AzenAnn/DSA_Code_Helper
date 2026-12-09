// @ds-problem: 03_stack_queue/P05_min_stack_ops
#include <iostream>
#include <stack>
#include <string>
using namespace std;

class MinStack {
public:
    void push(int x) {
        // TODO: 压入元素并 O(1) 维护最小值
        (void)x;
    }

    void pop() {
        // TODO: 若非空则弹出栈顶
    }

    bool empty() const {
        // TODO: 返回栈是否为空
        return true;
    }

    int top() const {
        // TODO: 返回栈顶元素
        return 0;
    }

    int getMin() const {
        // TODO: 返回栈内最小值
        return 0;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int Q;
    if (!(cin >> Q)) return 0;
    MinStack st;
    while (Q--) {
        string op;
        cin >> op;
        if (op == "PUSH") {
            int x;
            cin >> x;
            st.push(x);
        } else if (op == "POP") {
            st.pop();
        } else if (op == "TOP") {
            if (st.empty()) {
                cout << "EMPTY\n";
            } else {
                cout << st.top() << '\n';
            }
        } else if (op == "MIN") {
            if (st.empty()) {
                cout << "EMPTY\n";
            } else {
                cout << st.getMin() << '\n';
            }
        }
    }
    return 0;
}
