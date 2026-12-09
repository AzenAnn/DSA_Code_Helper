// @ds-problem: 03_stack_queue/P07_validate_stack_seq
#include <iostream>
#include <stack>
#include <vector>
using namespace std;

bool validateStackSequence(const vector<int> &pushed, const vector<int> &popped) {
    stack<int> st;
    size_t j = 0;
    for (int x : pushed) {
        st.push(x);
        while (!st.empty() && j < popped.size() && st.top() == popped[j]) {
            st.pop();
            ++j;
        }
    }
    return st.empty();
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T;
    if (!(cin >> T)) return 0;
    while (T--) {
        int n;
        cin >> n;
        vector<int> pushed(n), popped(n);
        for (int &x : pushed) cin >> x;
        for (int &x : popped) cin >> x;
        cout << (validateStackSequence(pushed, popped) ? "Yes" : "No") << '\n';
    }
    return 0;
}
