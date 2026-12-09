// @ds-problem: 09_search/P10_luogu_p2678
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    long long L = 0;
    int N = 0, M = 0;
    if (!(cin >> L >> N >> M)) {
        return 0;
    }
    vector<long long> d(N);
    for (int i = 0; i < N; i++) {
        cin >> d[i];
    }

    // TODO: 二分答案 + 贪心检查，求最短跳跃距离的最大值并输出
    (void)d;
    (void)M;

    return 0;
}
