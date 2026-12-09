// @ds-problem: 03_stack_queue/P25_luogu_p1760
#include <iostream>
#include <string>
using namespace std;

string solveHanoiMoves(int n) {
    // TODO: 使用高精度计算 2^n - 1 并返回十进制字符串
    (void)n;
    return "0";
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    cout << solveHanoiMoves(n) << '\n';
    return 0;
}
