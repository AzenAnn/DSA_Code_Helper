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

    set<int> avail;
    for (int i = 0; i < k; ++i) avail.insert(i);

    using BusyItem = pair<long long, int>;  // (end_time, server_id)
    priority_queue<BusyItem, vector<BusyItem>, greater<BusyItem>> busy;
    vector<int> cnt(k, 0);

    for (int i = 0; i < n; ++i) {
        while (!busy.empty() && busy.top().first <= arrival[i]) {
            avail.insert(busy.top().second);
            busy.pop();
        }
        if (avail.empty()) continue;

        auto it = avail.lower_bound(i % k);
        if (it == avail.end()) {
            it = avail.begin();
        }
        int srv = *it;
        avail.erase(it);
        cnt[srv]++;
        busy.emplace(arrival[i] + load[i], srv);
    }

    int mx = *max_element(cnt.begin(), cnt.end());
    bool first = true;
    for (int i = 0; i < k; ++i) {
        if (cnt[i] == mx) {
            if (!first) cout << ' ';
            cout << i;
            first = false;
        }
    }
    cout << '\n';
    return 0;
}
