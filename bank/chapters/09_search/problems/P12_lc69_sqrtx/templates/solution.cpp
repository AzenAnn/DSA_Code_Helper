// @ds-problem: 09_search/P12_lc69_sqrtx
#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) {
        return 0;
    }

    // TODO: 对每组查询 x，使用二分查找计算 floor(sqrt(x)) 并输出（注意防止 mid * mid 溢出）
    while (T--) {
        long long x = 0;
        cin >> x;
        (void)x;
    }

    return 0;
}
