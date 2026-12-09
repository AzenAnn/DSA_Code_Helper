// @ds-problem: 03_stack_queue/P08_base_conversion
#include <cstdint>
#include <iostream>
#include <stack>
#include <string>
using namespace std;

string convertBase(int a, const string &s, int b) {
    // TODO: 将 a 进制字符串 s 转为 uint64_t，再用栈短除取余转为 b 进制字符串
    (void)a;
    (void)s;
    (void)b;
    return "";
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int a, b;
    string s;
    if (!(cin >> a >> s >> b)) return 0;
    cout << convertBase(a, s, b) << '\n';
    return 0;
}
