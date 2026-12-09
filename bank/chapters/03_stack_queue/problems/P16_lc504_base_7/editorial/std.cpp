#include <iostream>
#include <stack>
#include <string>
using namespace std;

string convertToBase7(int num) {
    if (num == 0) return "0";
    bool neg = (num < 0);
    long long x = neg ? -(long long)num : (long long)num;
    stack<int> st;
    while (x > 0) {
        st.push(static_cast<int>(x % 7));
        x /= 7;
    }
    string res;
    if (neg) res.push_back('-');
    while (!st.empty()) {
        res.push_back(static_cast<char>('0' + st.top()));
        st.pop();
    }
    return res;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int num;
    if (!(cin >> num)) return 0;
    cout << convertToBase7(num) << '\n';
    return 0;
}
