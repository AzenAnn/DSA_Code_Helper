// @ds-problem: 03_stack_queue/P27_luogu_p1255
#include <iostream>
#include <string>
using namespace std;

string countStairsBig(int n) {
    // TODO: 使用高精度加法计算斐波那契递推 f(n)
    (void)n;
    return "0";
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    cout << countStairsBig(n) << '\n';
    return 0;
}
