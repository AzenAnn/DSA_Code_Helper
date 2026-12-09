// @ds-problem: 01_stl_simulation/P34_lc344_reverse_string
#include <algorithm>
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!getline(cin, s)) return 0;
    if (!s.empty() && s.back() == '\r') s.pop_back();

    // TODO: 原地反转字符串 s 并输出
    return 0;
}
