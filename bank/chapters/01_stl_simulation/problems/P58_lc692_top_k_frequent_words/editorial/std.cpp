#include <algorithm>
#include <iostream>
#include <queue>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

struct WordItem {
    int freq;
    string word;
};

// 小根堆：堆顶放当前前 k 个里最差的元素（频次更小；频次相同时字典序更大）
struct WorseFirst {
    bool operator()(const WordItem& a, const WordItem& b) const {
        if (a.freq != b.freq) return a.freq > b.freq;
        return a.word < b.word;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) return 0;

    unordered_map<string, int> cnt;
    cnt.reserve(static_cast<size_t>(n) * 2);
    for (int i = 0; i < n; i++) {
        string w;
        cin >> w;
        cnt[w]++;
    }

    priority_queue<WordItem, vector<WordItem>, WorseFirst> pq;
    for (const auto& kv : cnt) {
        pq.push({kv.second, kv.first});
        if (static_cast<int>(pq.size()) > k) {
            pq.pop();
        }
    }

    vector<string> ans;
    ans.reserve(k);
    while (!pq.empty()) {
        ans.push_back(pq.top().word);
        pq.pop();
    }
    reverse(ans.begin(), ans.end());

    for (const string& w : ans) {
        cout << w << '\n';
    }
    return 0;
}
