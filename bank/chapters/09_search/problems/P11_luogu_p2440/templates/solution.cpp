// @ds-problem: 09_search/P11_luogu_p2440
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    long long k = 0;
    if (!(cin >> n >> k)) {
        return 0;
    }
    vector<long long> L(n);
    for (int i = 0; i < n; i++) {
        cin >> L[i];
    }

    // TODO: 二分答案求最大可切长度 l（无法切出 k 段输出 0）
    (void)L;
    (void)k;

    return 0;
}
