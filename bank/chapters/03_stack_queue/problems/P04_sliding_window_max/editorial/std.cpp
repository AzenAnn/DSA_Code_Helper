// @ds-problem: 03_stack_queue/P04_sliding_window_max
#include <deque>
#include <iostream>
#include <vector>
using namespace std;

vector<int> slidingMax(const vector<int> &a, int k) {
    deque<int> dq;
    vector<int> res;
    res.reserve(a.size() - k + 1);
    for (int i = 0; i < (int)a.size(); i++) {
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (dq.front() <= i - k) dq.pop_front();
        if (i >= k - 1) res.push_back(a[dq.front()]);
    }
    return res;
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
