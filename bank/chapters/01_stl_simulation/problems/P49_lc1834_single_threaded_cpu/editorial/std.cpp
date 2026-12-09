#include <algorithm>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

struct Task {
    long long enqueue;
    long long duration;
    int id;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<Task> tasks(n);
    for (int i = 0; i < n; i++) {
        cin >> tasks[i].enqueue >> tasks[i].duration;
        tasks[i].id = i;
    }

    sort(tasks.begin(), tasks.end(), [](const Task& a, const Task& b) {
        if (a.enqueue != b.enqueue) return a.enqueue < b.enqueue;
        return a.id < b.id;
    });

    using P = pair<long long, int>; // (duration, id)
    priority_queue<P, vector<P>, greater<P>> pq;

    long long cur = 0;
    int ptr = 0;
    vector<int> ans;
    ans.reserve(n);

    while (static_cast<int>(ans.size()) < n) {
        if (pq.empty() && ptr < n && cur < tasks[ptr].enqueue) {
            cur = tasks[ptr].enqueue;
        }
        while (ptr < n && tasks[ptr].enqueue <= cur) {
            pq.push({tasks[ptr].duration, tasks[ptr].id});
            ptr++;
        }
        auto top = pq.top();
        pq.pop();
        ans.push_back(top.second);
        cur += top.first;
    }

    for (int i = 0; i < n; i++) {
        if (i) cout << ' ';
        cout << ans[i];
    }
    cout << '\n';
    return 0;
}
