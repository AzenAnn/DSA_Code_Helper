// @ds-problem: 03_stack_queue/P23_lc739_daily_temperatures
#include <iostream>
#include <vector>
using namespace std;

vector<int> dailyTemperatures(const vector<int> &temperatures) {
    // TODO: 使用单调栈计算每天需要等待的天数
    return vector<int>(temperatures.size(), 0);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<int> t(n);
    for (int i = 0; i < n; ++i) cin >> t[i];

    vector<int> ans = dailyTemperatures(t);
    for (int i = 0; i < n; ++i) {
        if (i) cout << ' ';
        cout << ans[i];
    }
    cout << '\n';
    return 0;
}
