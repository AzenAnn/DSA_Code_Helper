// @ds-problem: 02_linear_list/P21_luogu_b3631
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q = 0;
    if (!(cin >> q)) return 0;

    // TODO: 实现单向链表的插入(1 x y)、查询后继(2 x)与删除后继(3 x)
    for (int i = 0; i < q; ++i) {
        int op = 0, x = 0;
        cin >> op >> x;
        if (op == 1) {
            int y = 0;
            cin >> y;
            (void)y;
        }
        (void)x;
    }
    return 0;
}
