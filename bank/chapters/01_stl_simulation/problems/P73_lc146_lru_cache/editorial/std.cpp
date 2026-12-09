#include <iostream>
#include <list>
#include <string>
#include <unordered_map>
#include <utility>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int cap = 0, q = 0;
    if (!(cin >> cap >> q)) return 0;

    list<pair<int, int>> cache;
    unordered_map<int, list<pair<int, int>>::iterator> pos;
    pos.reserve(static_cast<size_t>(cap) * 2 + 16);

    for (int i = 0; i < q; ++i) {
        string op;
        cin >> op;
        if (op == "get") {
            int k = 0;
            cin >> k;
            auto it = pos.find(k);
            if (it == pos.end()) {
                cout << -1 << '\n';
            } else {
                cache.splice(cache.begin(), cache, it->second);
                cout << it->second->second << '\n';
            }
        } else {
            int k = 0, v = 0;
            cin >> k >> v;
            auto it = pos.find(k);
            if (it != pos.end()) {
                it->second->second = v;
                cache.splice(cache.begin(), cache, it->second);
            } else {
                if (static_cast<int>(cache.size()) == cap) {
                    int evictKey = cache.back().first;
                    pos.erase(evictKey);
                    cache.pop_back();
                }
                cache.emplace_front(k, v);
                pos[k] = cache.begin();
            }
        }
    }
    return 0;
}
