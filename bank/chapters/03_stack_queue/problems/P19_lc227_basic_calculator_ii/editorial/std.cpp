#include <cctype>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

long long calculate(const string &s) {
    vector<long long> st;
    char op = '+';
    size_t i = 0;
    const size_t n = s.size();
    while (i < n) {
        while (i < n && (s[i] == ' ' || s[i] == '\r' || s[i] == '\n')) ++i;
        if (i >= n) break;
        long long num = 0;
        while (i < n && isdigit(static_cast<unsigned char>(s[i]))) {
            num = num * 10 + (s[i] - '0');
            ++i;
        }
        if (op == '+') {
            st.push_back(num);
        } else if (op == '-') {
            st.push_back(-num);
        } else if (op == '*') {
            st.back() *= num;
        } else if (op == '/') {
            st.back() /= num;
        }
        while (i < n && (s[i] == ' ' || s[i] == '\r' || s[i] == '\n')) ++i;
        if (i < n) {
            op = s[i];
            ++i;
        }
    }
    long long ans = 0;
    for (long long v : st) ans += v;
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
