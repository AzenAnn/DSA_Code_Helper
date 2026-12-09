#include <climits>
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    getline(cin, s);
    if (!s.empty() && s.back() == '\r') s.pop_back();

    size_t i = 0;
    const size_t n = s.size();
    while (i < n && s[i] == ' ') ++i;

    int sign = 1;
    if (i < n && (s[i] == '+' || s[i] == '-')) {
        if (s[i] == '-') sign = -1;
        ++i;
    }

    long long ans = 0;
    const long long POS_LIM = static_cast<long long>(INT_MAX);
    const long long NEG_LIM = -static_cast<long long>(INT_MIN);

    while (i < n && s[i] >= '0' && s[i] <= '9') {
        ans = ans * 10 + (s[i] - '0');
        if (sign == 1 && ans >= POS_LIM) {
            cout << INT_MAX << '\n';
            return 0;
        }
        if (sign == -1 && ans >= NEG_LIM) {
            cout << INT_MIN << '\n';
            return 0;
        }
        ++i;
    }

    cout << sign * ans << '\n';
    return 0;
}
