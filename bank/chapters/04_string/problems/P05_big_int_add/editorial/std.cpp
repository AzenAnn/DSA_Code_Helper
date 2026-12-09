// @ds-problem: 04_string/P05_big_int_add
#include <algorithm>
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string A, B;
    if (!(cin >> A >> B)) return 0;

    int i = static_cast<int>(A.size()) - 1;
    int j = static_cast<int>(B.size()) - 1;
    int carry = 0;

    string res;
    res.reserve(max(A.size(), B.size()) + 1);

    while (i >= 0 || j >= 0 || carry > 0) {
        int sum = carry;
        if (i >= 0) sum += A[i--] - '0';
        if (j >= 0) sum += B[j--] - '0';
        res.push_back(static_cast<char>('0' + (sum % 10)));
        carry = sum / 10;
    }

    // 去除高位多余的 '0'（当前 res 为低位在前，高位在末尾）
    while (res.size() > 1 && res.back() == '0') {
        res.pop_back();
    }

    reverse(res.begin(), res.end());
    cout << res << '\n';
    return 0;
}
