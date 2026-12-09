// @ds-problem: 01_stl_simulation/P68_lc1094_car_pooling
#include <algorithm>
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

struct Trip {
    long long num = 0;
    int from = 0;
    int to = 0;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    long long capacity = 0;
    if (!(cin >> n >> capacity)) return 0;
    vector<Trip> trips(n);
    for (int i = 0; i < n; ++i) {
        cin >> trips[i].num >> trips[i].from >> trips[i].to;
    }

    // TODO: 模拟沿途上下车过程，判断是否全程不超载，输出 true 或 false
    (void)capacity;
    return 0;
}
