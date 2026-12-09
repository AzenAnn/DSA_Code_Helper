// @ds-problem: 03_stack_queue/P01_valid_parentheses
#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isValid(const string &s) {
    // TODO: 使用栈检验括号序列是否合法
    (void)s;
    return false;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T;
    if (!(cin >> T)) return 0;
    while (T--) {
        string s;
        cin >> s;
        cout << (isValid(s) ? "YES" : "NO") << '\n';
    }
    return 0;
}
