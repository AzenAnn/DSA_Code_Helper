// @ds-problem: 01_stl_simulation/P73_lc146_lru_cache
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

    // TODO: 使用 list + unordered_map 实现 O(1) 的 LRU 缓存
    for (int i = 0; i < q; ++i) {
        string op;
        cin >> op;
        if (op == "get") {
            int k = 0;
            cin >> k;
            (void)k;
        } else {
            int k = 0, v = 0;
            cin >> k >> v;
            (void)k;
            (void)v;
        }
    }
    return 0;
}
