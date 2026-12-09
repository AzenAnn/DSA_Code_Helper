#include <algorithm>
#include <iostream>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    unordered_map<int, int> cnt;
    cnt.reserve(static_cast<size_t>(n) * 2);
    for (int i = 0; i < n; i++) {
        int x = 0;
        cin >> x;
        cnt[x]++;
    }

    vector<pair<int, int>> items;
    items.reserve(cnt.size());
    for (const auto& kv : cnt) {
        items.push_back({kv.second, -kv.first});
    }
    sort(items.begin(), items.end());

    bool first = true;
    for (const auto& item : items) {
        int freq = item.first;
        int val = -item.second;
        for (int i = 0; i < freq; i++) {
            if (!first) cout << ' ';
            first = false;
            cout << val;
        }
    }
    cout << '\n';
    return 0;
}
