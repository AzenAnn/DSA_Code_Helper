// @ds-problem: 03_stack_queue/P20_luogu_p1981
#include <iostream>
#include <string>
using namespace std;

int evalMod10000(const string &s) {
    // TODO: 计算仅含 + 和 * 的表达式结果对 10000 取模的值
    (void)s;
    return 0;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) return 0;
    cout << evalMod10000(s) << '\n';
    return 0;
}
