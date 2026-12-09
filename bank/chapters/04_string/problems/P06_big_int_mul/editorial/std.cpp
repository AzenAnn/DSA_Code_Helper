// @ds-problem: 04_string/P06_big_int_mul
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string A, B;
    if (!(cin >> A >> B)) return 0;

    int n = static_cast<int>(A.size());
    int m = static_cast<int>(B.size());

    // 将字符串按低位在下标 0 的顺序转为数字数组
    vector<int> a(n), b(m);
    for (int i = 0; i < n; ++i) a[i] = A[n - 1 - i] - '0';
    for (int j = 0; j < m; ++j) b[j] = B[m - 1 - j] - '0';

    vector<int> c(n + m, 0);
    for (int i = 0; i < n; ++i) {
        if (a[i] == 0) continue;
        for (int j = 0; j < m; ++j) {
            c[i + j] += a[i] * b[j];
        }
    }

    // 从低位向高位统一处理进位
    int carry = 0;
    for (int k = 0; k < n + m; ++k) {
        int val = c[k] + carry;
        c[k] = val % 10;
        carry = val / 10;
    }

    // 去除高位多余的 0，同时保留至少一位（应对乘积为 0 的情况）
    int top = n + m - 1;
    while (top > 0 && c[top] == 0) {
        --top;
    }

    string out;
    out.reserve(static_cast<size_t>(top + 1));
    for (int k = top; k >= 0; --k) {
        out.push_back(static_cast<char>('0' + c[k]));
    }
    cout << out << '\n';
    return 0;
}
