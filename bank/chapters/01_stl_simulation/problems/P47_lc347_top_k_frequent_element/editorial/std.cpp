#include <algorithm>
#include <iostream>
#include <queue>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

struct Node {
    int freq;
    int val;
};

// 小根堆：堆顶放当前前 k 个里“最差”的元素（频次更小；频次相同时数值更大）
struct WorseFirst {
    bool operator()(const Node& a, const Node& b) const {
        if (a.freq != b.freq) return a.freq > b.freq;
        return a.val < b.val;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) return 0;

    unordered_map<int, int> cnt;
    cnt.reserve(static_cast<size_t>(n) * 2);
    for (int i = 0; i < n; i++) {
        int x = 0;
        cin >> x;
        cnt[x]++;
    }

    priority_queue<Node, vector<Node>, WorseFirst> pq;
    for (const auto& kv : cnt) {
        pq.push({kv.second, kv.first});
        if (static_cast<int>(pq.size()) > k) {
            pq.pop();
        }
    }

    vector<int> ans;
    ans.reserve(k);
    while (!pq.empty()) {
        ans.push_back(pq.top().val);
        pq.pop();
    }
    reverse(ans.begin(), ans.end());

    for (int i = 0; i < static_cast<int>(ans.size()); i++) {
        if (i) cout << ' ';
        cout << ans[i];
    }
    cout << '\n';
    return 0;
}
