#include <iostream>
#include <queue>
#include <vector>
using namespace std;

struct Item {
    int val;
    int lid;
    int pos;
    bool operator>(const Item& other) const {
        return val > other.val;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int k = 0;
    if (!(cin >> k)) return 0;

    vector<vector<int>> lists(k);
    priority_queue<Item, vector<Item>, greater<Item>> pq;
    for (int i = 0; i < k; i++) {
        int m = 0;
        cin >> m;
        lists[i].resize(m);
        for (int j = 0; j < m; j++) {
            cin >> lists[i][j];
        }
        if (m > 0) {
            pq.push({lists[i][0], i, 0});
        }
    }

    if (pq.empty()) {
        cout << "EMPTY\n";
        return 0;
    }

    bool first = true;
    while (!pq.empty()) {
        Item cur = pq.top();
        pq.pop();
        if (!first) cout << ' ';
        first = false;
        cout << cur.val;
        int nxt = cur.pos + 1;
        if (nxt < static_cast<int>(lists[cur.lid].size())) {
            pq.push({lists[cur.lid][nxt], cur.lid, nxt});
        }
    }
    cout << '\n';
    return 0;
}
