// @ds-problem: 03_stack_queue/P09_rpn_eval
#include <iostream>
#include <stack>
#include <string>
#include <vector>
using namespace std;

long long evalRPN(const vector<string> &tokens) {
    // TODO: 使用操作数栈计算后缀表达式（注意 - 和 / 的左右操作数顺序与 long long）
    (void)tokens;
    return 0;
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
