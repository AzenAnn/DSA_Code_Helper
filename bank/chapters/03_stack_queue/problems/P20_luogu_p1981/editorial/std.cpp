#include <cctype>
#include <iostream>
#include <string>
using namespace std;

int evalMod10000(const string &s) {
    const long long MOD = 10000;
    long long ans = 0;
    size_t i = 0;
    const size_t n = s.size();
    while (i < n) {
        long long term = 1;
        while (true) {
            long long num = 0;
            while (i < n && isdigit(static_cast<unsigned char>(s[i]))) {
                num = (num * 10 + (s[i] - '0')) % MOD;
                ++i;
            }
            term = (term * num) % MOD;
            if (i < n && s[i] == '*') {
                ++i;
            } else {
                break;
            }
        }
        ans = (ans + term) % MOD;
        if (i < n && s[i] == '+') {
            ++i;
        }
    }
    return static_cast<int>(ans);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) return 0;
    cout << evalMod10000(s) << '\n';
    return 0;
}
