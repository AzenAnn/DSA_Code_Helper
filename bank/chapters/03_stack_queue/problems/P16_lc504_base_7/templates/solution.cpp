// @ds-problem: 03_stack_queue/P16_lc504_base_7
#include <iostream>
#include <stack>
#include <string>
using namespace std;

string convertToBase7(int num) {
    // TODO: 使用栈实现除 7 取余法，将 num 转为七进制字符串
    (void)num;
    return "0";
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int num;
    if (!(cin >> num)) return 0;
    cout << convertToBase7(num) << '\n';
    return 0;
}
