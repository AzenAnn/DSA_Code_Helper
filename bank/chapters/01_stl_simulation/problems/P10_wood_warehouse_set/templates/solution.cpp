// @ds-problem: 01_stl_simulation/P10_wood_warehouse_set
#include <iostream>
#include <iterator>
#include <set>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0;
    if (!(cin >> m)) return 0;
    set<long long> warehouse;

    for (int i = 0; i < m; ++i) {
        int op = 0;
        long long len = 0;
        cin >> op >> len;
        // TODO: 处理进货(op=1)与出货(op=2)操作
        (void)op;
        (void)len;
    }
    (void)warehouse;
    return 0;
}
