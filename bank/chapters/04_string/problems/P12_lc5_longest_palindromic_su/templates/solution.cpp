// @ds-problem: 04_string/P12_lc5_longest_palindromic_su
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) return 0;

    // TODO: 找出 s 中最早出现的最长回文子串并输出
    cout << s.substr(0, 1) << '\n';
    return 0;
}
