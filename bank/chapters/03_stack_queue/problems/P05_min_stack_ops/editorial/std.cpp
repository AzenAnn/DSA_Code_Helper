// @ds-problem: 03_stack_queue/P05_min_stack_ops
#include <algorithm>
#include <iostream>
#include <stack>
#include <string>
using namespace std;

class MinStack {
private:
    stack<int> dataSt;
    stack<int> minSt;

public:
    void push(int x) {
        dataSt.push(x);
        if (minSt.empty()) {
            minSt.push(x);
        } else {
            minSt.push(min(x, minSt.top()));
        }
    }

    void pop() {
        if (dataSt.empty()) return;
        dataSt.pop();
        minSt.pop();
    }

    bool empty() const {
        return dataSt.empty();
    }

    int top() const {
        return dataSt.top();
    }

    int getMin() const {
        return minSt.top();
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
