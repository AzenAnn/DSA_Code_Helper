#include <iostream>
#include <queue>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    priority_queue<int> pq;
    for (int i = 0; i < n; i++) {
        int x = 0;
        cin >> x;
        pq.push(x);
    }

    while (pq.size() >= 2) {
        int y = pq.top();
        pq.pop();
        int x = pq.top();
        pq.pop();
        if (y > x) {
            pq.push(y - x);
        }
    }
    cout << (pq.empty() ? 0 : pq.top()) << '\n';
    return 0;
}
