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
        if (sz[stackNum] < cap) {
            data[stackNum * cap + sz[stackNum]] = value;
            ++sz[stackNum];
        }
    }

    int pop(int stackNum) {
        if (sz[stackNum] == 0) return -1;
        --sz[stackNum];
        return data[stackNum * cap + sz[stackNum]];
    }

    int peek(int stackNum) {
        if (sz[stackNum] == 0) return -1;
        return data[stackNum * cap + sz[stackNum] - 1];
    }

    bool isEmpty(int stackNum) {
        return sz[stackNum] == 0;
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
