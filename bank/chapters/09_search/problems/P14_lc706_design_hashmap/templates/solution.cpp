// @ds-problem: 09_search/P14_lc706_design_hashmap
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q = 0;
    if (!(cin >> q)) {
        return 0;
    }

    // TODO: 手写开放定址线性探测（带懒删除）或链地址法哈希映射，处理 q 条操作
    while (q--) {
        string op;
        cin >> op;
        if (op == "put") {
            int k = 0, v = 0;
            cin >> k >> v;
            (void)k;
            (void)v;
        } else {
            int k = 0;
            cin >> k;
            (void)k;
        }
    }

    return 0;
}
