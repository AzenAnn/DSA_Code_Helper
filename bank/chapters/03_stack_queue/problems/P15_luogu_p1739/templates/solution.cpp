// @ds-problem: 03_stack_queue/P15_luogu_p1739
#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool checkExpr(const string &s) {
    // TODO: 判断 '@' 之前的圆括号是否匹配
    (void)s;
    return false;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) return 0;
    cout << (checkExpr(s) ? "YES" : "NO") << '\n';
    return 0;
}
