// @ds-problem: 01_stl_simulation/P44_luogu_p1090
#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    priority_queue<long long, vector<long long>, greater<long long>> pq;
    for (int i = 0; i < n; i++) {
        long long x = 0;
        cin >> x;
        pq.push(x);
    }

    // TODO: 每次取出最轻的两堆合并并放回堆中，累加体力消耗并输出
    return 0;
}
