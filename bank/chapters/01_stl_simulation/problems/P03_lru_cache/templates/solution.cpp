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

    explicit LRUCache(int capacity) : cap(capacity) {}

    int get(int key) {
        // TODO: 若 key 存在，将其挪至表头并返回 value；否则返回 -1
        (void)key;
        return -1;
    }

    void put(int key, int value) {
        // TODO: 若 key 存在则更新并挪至表头；否则插入表头（满时先淘汰表尾）
        (void)key;
        (void)value;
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
