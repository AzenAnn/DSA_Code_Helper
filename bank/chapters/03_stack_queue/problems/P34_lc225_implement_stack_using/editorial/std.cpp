#include <iostream>
#include <queue>
#include <string>
using namespace std;

class MyStack {
private:
    queue<int> que;

public:
    void push(int x) {
        size_t sz = que.size();
        que.push(x);
        for (size_t i = 0; i < sz; ++i) {
            que.push(que.front());
            que.pop();
        }
    }

    bool empty() const {
        return que.empty();
    }

    bool top(int &val) const {
        if (que.empty()) return false;
        val = que.front();
        return true;
    }

    bool pop(int &val) {
        if (que.empty()) return false;
        val = que.front();
        que.pop();
        return true;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q;
    if (!(cin >> q)) return 0;

    MyStack st;
    string op;
    for (int i = 0; i < q; ++i) {
        cin >> op;
        if (op == "push") {
            int x;
            cin >> x;
            st.push(x);
        } else if (op == "pop") {
            int val = 0;
            if (st.pop(val)) cout << val << '\n';
            else cout << "EMPTY\n";
        } else if (op == "top") {
            int val = 0;
            if (st.top(val)) cout << val << '\n';
            else cout << "EMPTY\n";
        } else if (op == "empty") {
            cout << (st.empty() ? "true" : "false") << '\n';
        }
    }
    return 0;
}
