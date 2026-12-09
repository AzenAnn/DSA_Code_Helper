// @ds-problem: 03_stack_queue/P14_lc20_valid_parentheses
#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isValid(const string &s) {
    // TODO: 使用栈判断括号字符串是否有效
    (void)s;
    return false;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) return 0;
    cout << (isValid(s) ? "true" : "false") << '\n';
    return 0;
}
