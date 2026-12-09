// @ds-problem: 03_stack_queue/P19_lc227_basic_calculator_ii
#include <iostream>
#include <string>
#include <vector>
using namespace std;

long long calculate(const string &s) {
    // TODO: 实现不含括号的四则运算中缀表达式求值
    (void)s;
    return 0;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!getline(cin, s)) return 0;
    cout << calculate(s) << '\n';
    return 0;
}
