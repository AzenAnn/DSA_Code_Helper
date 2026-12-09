#include <algorithm>
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    int k = 0;
    if (!(cin >> n >> k)) {
        return 0;
    }

    using Node = pair<long long, int>;  // (weight, height)
    priority_queue<Node, vector<Node>, greater<Node>> pq;

    for (int i = 0; i < n; ++i) {
        long long w = 0;
        cin >> w;
        pq.push({w, 0});
    }

    int rem = (n - 1) % (k - 1);
    if (rem != 0) {
        int pad = (k - 1) - rem;
        for (int i = 0; i < pad; ++i) {
            pq.push({0LL, 0});
        }
    }

    long long totalWpl = 0;
    while (pq.size() > 1) {
        long long sumW = 0;
        int maxH = 0;
        for (int i = 0; i < k; ++i) {
            Node cur = pq.top();
            pq.pop();
            sumW += cur.first;
            maxH = max(maxH, cur.second);
        }
        totalWpl += sumW;
        pq.push({sumW, maxH + 1});
    }

    cout << totalWpl << "\n" << pq.top().second << "\n";
    return 0;
}
