// @ds-problem: 01_stl_simulation/P03_lru_cache
#include <iostream>
#include <list>
#include <string>
#include <unordered_map>
#include <utility>
using namespace std;

struct LRUCache {
    int cap;
    list<pair<int, int>> lst;
    unordered_map<int, list<pair<int, int>>::iterator> pos;

    explicit LRUCache(int capacity) : cap(capacity) {
        pos.reserve(static_cast<size_t>(capacity) * 2 + 16);
    }

    void touch(list<pair<int, int>>::iterator it) {
        lst.splice(lst.begin(), lst, it);
    }

    int get(int key) {
        auto f = pos.find(key);
        if (f == pos.end()) return -1;
        touch(f->second);
        return f->second->second;
    }

    void put(int key, int value) {
        auto f = pos.find(key);
        if (f != pos.end()) {
            f->second->second = value;
            touch(f->second);
            return;
        }
        if (static_cast<int>(lst.size()) == cap) {
            pos.erase(lst.back().first);
            lst.pop_back();
        }
        lst.push_front({key, value});
        pos[key] = lst.begin();
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int cap = 0, q = 0;
    if (!(cin >> cap >> q)) return 0;
    LRUCache cache(cap);

    while (q--) {
        string op;
        cin >> op;
        if (op == "PUT") {
            int k, v;
            cin >> k >> v;
            cache.put(k, v);
        } else if (op == "GET") {
            int k;
            cin >> k;
            cout << cache.get(k) << '\n';
        }
    }
    return 0;
}
