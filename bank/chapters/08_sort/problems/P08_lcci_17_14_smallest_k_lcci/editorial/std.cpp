#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) {
        return 0;
    }

    priority_queue<int> maxHeap;
    for (int i = 0; i < n; ++i) {
        int x = 0;
        cin >> x;
        if (k == 0) {
            continue;
        }
        if (static_cast<int>(maxHeap.size()) < k) {
            maxHeap.push(x);
        } else if (x < maxHeap.top()) {
            maxHeap.pop();
            maxHeap.push(x);
        }
    }

    vector<int> ans;
    ans.reserve(k);
    while (!maxHeap.empty()) {
        ans.push_back(maxHeap.top());
        maxHeap.pop();
    }
    reverse(ans.begin(), ans.end());

    for (int i = 0; i < static_cast<int>(ans.size()); ++i) {
        if (i > 0) {
            cout << ' ';
        }
        cout << ans[i];
    }
    cout << '\n';
    return 0;
}
