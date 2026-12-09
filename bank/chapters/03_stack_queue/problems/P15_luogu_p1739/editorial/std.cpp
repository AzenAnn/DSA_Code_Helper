#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool checkExpr(const string &s) {
    stack<char> st;
    for (char c : s) {
        if (c == '@') break;
        if (c == '(') {
            st.push(c);
        } else if (c == ')') {
            if (st.empty()) return false;
            st.pop();
        }
    }
    return st.empty();
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) return 0;
    cout << (checkExpr(s) ? "YES" : "NO") << '\n';
    return 0;
}
