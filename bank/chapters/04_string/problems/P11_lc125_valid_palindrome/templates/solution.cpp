// @ds-problem: 04_string/P11_lc125_valid_palindrome
#include <cctype>
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!getline(cin, s)) return 0;
    if (!s.empty() && s.back() == '\r') s.pop_back();

    // TODO: 忽略大小写与非字母数字字符，双指针判断是否为回文串，输出 true 或 false
    (void)s;
    return 0;
}
