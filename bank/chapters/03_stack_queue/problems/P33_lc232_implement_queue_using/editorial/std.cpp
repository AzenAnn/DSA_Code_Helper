#include <iostream>
#include <stack>
#include <string>
using namespace std;

class MyQueue {
private:
    stack<int> inSt;
    stack<int> outSt;

    void transfer() {
        if (outSt.empty()) {
            while (!inSt.empty()) {
                outSt.push(inSt.top());
                inSt.pop();
            }
        }
    }

public:
    void push(int x) {
        inSt.push(x);
    }

    bool empty() const {
        return inSt.empty() && outSt.empty();
    }

    bool peek(int &val) {
        transfer();
        if (outSt.empty()) return false;
        val = outSt.top();
        return true;
    }

    bool pop(int &val) {
        transfer();
        if (outSt.empty()) return false;
        val = outSt.top();
        outSt.pop();
        return true;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q;
    if (!(cin >> q)) return 0;

    MyQueue mq;
    string op;
    for (int i = 0; i < q; ++i) {
        cin >> op;
        if (op == "push") {
            int x;
            cin >> x;
            mq.push(x);
        } else if (op == "pop") {
            int val = 0;
            if (mq.pop(val)) cout << val << '\n';
            else cout << "EMPTY\n";
        } else if (op == "peek") {
            int val = 0;
            if (mq.peek(val)) cout << val << '\n';
            else cout << "EMPTY\n";
        } else if (op == "empty") {
            cout << (mq.empty() ? "true" : "false") << '\n';
        }
    }
    return 0;
}
