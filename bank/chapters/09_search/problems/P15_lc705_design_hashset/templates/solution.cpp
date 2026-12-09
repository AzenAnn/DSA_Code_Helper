// @ds-problem: 09_search/P15_lc705_design_hashset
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

    // TODO: 手写开放定址线性探测（带懒删除）或链地址法哈希集合，处理 q 条操作
    while (q--) {
        string op;
        int k = 0;
        cin >> op >> k;
        (void)op;
        (void)k;
    }

    return 0;
}
