// @ds-problem: 03_stack_queue/P18_lc224_basic_calculator
#include <iostream>
#include <stack>
#include <string>
using namespace std;

long long calculate(const string &s) {
    // TODO: 直接计算含加减、括号、空格与一元负号的中缀表达式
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
