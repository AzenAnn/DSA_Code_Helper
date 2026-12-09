// @ds-problem: 03_stack_queue/P09_rpn_eval
#include <iostream>
#include <stack>
#include <string>
#include <vector>
using namespace std;

long long evalRPN(const vector<string> &tokens) {
    stack<long long> st;
    for (const string &tok : tokens) {
        if (tok == "+" || tok == "-" || tok == "*" || tok == "/") {
            long long b = st.top();
            st.pop();
            long long a = st.top();
            st.pop();
            if (tok == "+") {
                st.push(a + b);
            } else if (tok == "-") {
                st.push(a - b);
            } else if (tok == "*") {
                st.push(a * b);
            } else {
                st.push(a / b);
            }
        } else {
            st.push(stoll(tok));
        }
    }
    return st.top();
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<string> tokens(n);
    for (int i = 0; i < n; ++i) cin >> tokens[i];
    cout << evalRPN(tokens) << '\n';
    return 0;
}
