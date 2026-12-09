// @ds-problem: 01_stl_simulation/P13_min_time_diff
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<string> times(n);
    for (int i = 0; i < n; ++i) {
        cin >> times[i];
    }

    // TODO: 解析 HH:MM 为分钟数，结合鸽巢原理与环形首尾差求最小分钟差
    return 0;
}
