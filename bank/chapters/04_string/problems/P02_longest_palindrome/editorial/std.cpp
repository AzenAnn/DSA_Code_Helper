// @ds-problem: 04_string/P02_longest_palindrome
#include <iostream>
#include <string>
using namespace std;

string longestPalindrome(const string &s) {
    int n = (int)s.size();
    int best = 0, start = 0;
    for (int c = 0; c < 2 * n - 1; c++) {
        int l = c / 2;
        int r = l + c % 2;
        while (l >= 0 && r < n && s[l] == s[r]) {
            l--;
            r++;
        }
        int len = r - l - 1;
        int st = l + 1;
        if (len > best || (len == best && st < start)) {
            best = len;
            start = st;
        }
    }
    return s.substr(start, best);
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
