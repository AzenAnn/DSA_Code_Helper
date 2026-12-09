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

    sort(trips.begin(), trips.end(), [](const Trip& a, const Trip& b) {
        return a.from < b.from;
    });

    using Event = pair<int, long long>;  // (to, num)
    priority_queue<Event, vector<Event>, greater<Event>> pq;
    long long cur = 0;

    for (const auto& t : trips) {
        while (!pq.empty() && pq.top().first <= t.from) {
            cur -= pq.top().second;
            pq.pop();
        }
        cur += t.num;
        if (cur > capacity) {
            cout << "false\n";
            return 0;
        }
        pq.emplace(t.to, t.num);
    }

    cout << "true\n";
    return 0;
}
