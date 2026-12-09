#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int k = 0, n = 0, q = 0;
    if (!(cin >> k >> n >> q)) return 0;

    priority_queue<int, vector<int>, greater<int>> pq;
    auto push_val = [&](int x) {
        pq.push(x);
        if (static_cast<int>(pq.size()) > k) {
            pq.pop();
        }
    };

    for (int i = 0; i < n; i++) {
        int x = 0;
        cin >> x;
        push_val(x);
    }

    for (int i = 0; i < q; i++) {
        int x = 0;
        cin >> x;
        push_val(x);
        cout << pq.top() << '\n';
    }
    return 0;
}
