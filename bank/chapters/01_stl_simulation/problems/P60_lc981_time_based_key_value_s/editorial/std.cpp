#include <algorithm>
#include <iostream>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q = 0;
    if (!(cin >> q)) return 0;

    unordered_map<string, vector<pair<int, string>>> store;
    store.reserve(16384);

    for (int i = 0; i < q; ++i) {
        string op;
        cin >> op;
        if (op == "SET") {
            string key, val;
            int ts = 0;
            cin >> key >> val >> ts;
            store[key].emplace_back(ts, std::move(val));
        } else {
            string key;
            int ts = 0;
            cin >> key >> ts;
            auto it = store.find(key);
            if (it == store.end()) {
                cout << "NULL\n";
                continue;
            }
            const auto& vec = it->second;
            auto pos = upper_bound(
                vec.begin(), vec.end(), ts,
                [](int target, const pair<int, string>& item) {
                    return target < item.first;
                });
            if (pos == vec.begin()) {
                cout << "NULL\n";
            } else {
                cout << prev(pos)->second << '\n';
            }
        }
    }
    return 0;
}
