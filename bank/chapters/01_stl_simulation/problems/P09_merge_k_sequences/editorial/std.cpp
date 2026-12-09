// @ds-problem: 01_stl_simulation/P09_merge_k_sequences
#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

struct Node {
    long long sum;
    int i;
    int j;
    bool operator>(const Node &other) const {
        return sum > other.sum;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<long long> a(n), b(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    for (int i = 0; i < n; ++i) cin >> b[i];

    priority_queue<Node, vector<Node>, greater<Node>> pq;
    for (int i = 0; i < n; ++i) {
        pq.push({a[i] + b[0], i, 0});
    }

    for (int k = 0; k < n; ++k) {
        Node cur = pq.top();
        pq.pop();
        if (k > 0) cout << ' ';
        cout << cur.sum;
        if (cur.j + 1 < n) {
            pq.push({a[cur.i] + b[cur.j + 1], cur.i, cur.j + 1});
        }
    }
    cout << '\n';
    return 0;
}
