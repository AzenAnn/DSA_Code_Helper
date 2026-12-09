// @ds-problem: 06_tree_binary_tree/P04_huffman_wpl
#include <functional>
#include <iostream>
#include <queue>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }

    vector<long long> w(n);
    for (int i = 0; i < n; ++i) {
        cin >> w[i];
    }

    if (n <= 1) {
        cout << 0 << '\n';
        return 0;
    }

    priority_queue<long long, vector<long long>, greater<long long>> pq(w.begin(), w.end());
    long long wpl = 0;
    while (pq.size() > 1) {
        long long a = pq.top();
        pq.pop();
        long long b = pq.top();
        pq.pop();
        long long merged = a + b;
        wpl += merged;
        pq.push(merged);
    }

    cout << wpl << '\n';
    return 0;
}
