// @ds-problem: 01_stl_simulation/P69_lc1606_find_servers_that_hand
#include <algorithm>
#include <functional>
#include <iostream>
#include <queue>
#include <set>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int k = 0, n = 0;
    if (!(cin >> k >> n)) return 0;
    vector<long long> arrival(n), load(n);
    for (int i = 0; i < n; ++i) cin >> arrival[i];
    for (int i = 0; i < n; ++i) cin >> load[i];

    // TODO: 使用小根堆 + set 模拟请求调度，升序输出最繁忙的服务器编号
    (void)k;
    return 0;
}
