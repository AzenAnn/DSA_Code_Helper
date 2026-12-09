// @ds-problem: 03_stack_queue/P02_infix_eval
#include <cctype>
#include <iostream>
#include <stack>
#include <string>
using namespace std;

long long evalInfix(const string &s) {
    // TODO: 使用运算数栈与运算符栈直接求值
    (void)s;
    return 0;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T;
    if (!(cin >> T)) return 0;
    string line;
    getline(cin, line); // 吃掉 T 所在行的换行符
    while (T--) {
        getline(cin, line);
        cout << evalInfix(line) << '\n';
    }
    return 0;
}
