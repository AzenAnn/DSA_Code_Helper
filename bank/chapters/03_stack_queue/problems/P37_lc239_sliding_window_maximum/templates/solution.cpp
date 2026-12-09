// @ds-problem: 03_stack_queue/P37_lc239_sliding_window_maximum
#include <deque>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, k;
    if (!(cin >> n >> k)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    // TODO: 使用单调递减双端队列输出每个大小为 k 的滑动窗口最大值
    (void)k;
    (void)a;
    return 0;
}
