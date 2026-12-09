// @ds-problem: 03_stack_queue/P21_luogu_p1044
#include <iostream>
using namespace std;

long long countStackSequences(int n) {
    // TODO: 计算 n 个元素的合法出栈序列总数（第 n 个卡特兰数）
    (void)n;
    return 0;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    cout << countStackSequences(n) << '\n';
    return 0;
}
