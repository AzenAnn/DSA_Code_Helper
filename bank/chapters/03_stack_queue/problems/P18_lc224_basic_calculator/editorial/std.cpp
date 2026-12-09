#include <cctype>
#include <iostream>
#include <stack>
#include <string>
using namespace std;

long long calculate(const string &s) {
    stack<int> ops;
    ops.push(1);
    int sign = 1;
    long long ans = 0;

    size_t n = s.size();
    size_t i = 0;
    while (i < n) {
        if (s[i] == ' ' || s[i] == '\r') {
            ++i;
        } else if (s[i] == '+') {
            sign = ops.top();
            ++i;
        } else if (s[i] == '-') {
            sign = -ops.top();
            ++i;
        } else if (s[i] == '(') {
            ops.push(sign);
            ++i;
        } else if (s[i] == ')') {
            ops.pop();
            ++i;
        } else if (isdigit(static_cast<unsigned char>(s[i]))) {
            long long num = 0;
            while (i < n && isdigit(static_cast<unsigned char>(s[i]))) {
                num = num * 10 + (s[i] - '0');
                ++i;
            }
            ans += static_cast<long long>(sign) * num;
        } else {
            ++i;
        }
    }
    return ans;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!getline(cin, s)) return 0;
    cout << calculate(s) << '\n';
    return 0;
}
