// @ds-problem: 04_string/P02_longest_palindrome
#include <iostream>
#include <string>
using namespace std;

string longestPalindrome(const string &s) {
    // TODO: 中心扩展法求最早出现的最长回文子串
    (void)s;
    return "";
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) return 0;
    string ans = longestPalindrome(s);
    cout << ans.size() << '\n' << ans << '\n';
    return 0;
}
