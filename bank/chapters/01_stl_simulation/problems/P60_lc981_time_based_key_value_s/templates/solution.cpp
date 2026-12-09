// @ds-problem: 01_stl_simulation/P60_lc981_time_based_key_value_s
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

    // TODO: 维护每个 key 的 (timestamp, value) 列表，处理 SET 与 GET 操作
    for (int i = 0; i < q; ++i) {
        string op;
        cin >> op;
        if (op == "SET") {
            string key, val;
            int ts = 0;
            cin >> key >> val >> ts;
            (void)ts;
        } else {
            string key;
            int ts = 0;
            cin >> key >> ts;
            (void)ts;
        }
    }
    return 0;
}
