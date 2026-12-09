// @ds-problem: 03_stack_queue/P04_sliding_window_max
#include <deque>
#include <iostream>
#include <vector>
using namespace std;

vector<int> slidingMax(const vector<int> &a, int k) {
    // TODO: 使用 deque 维护单调递减队列，返回每个窗口的最大值
    (void)a;
    (void)k;
    return {};
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, k;
    if (!(cin >> n >> k)) return 0;
    vector<int> a(n);
    for (int &x : a) cin >> x;

    vector<int> ans = slidingMax(a, k);
    for (size_t i = 0; i < ans.size(); i++) {
        cout << ans[i] << (i + 1 < ans.size() ? ' ' : '\n');
    }
    return 0;
}
