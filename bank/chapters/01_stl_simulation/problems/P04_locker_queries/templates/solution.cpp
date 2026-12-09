// @ds-problem: 01_stl_simulation/P04_locker_queries
#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, q = 0;
    if (!(cin >> n >> q)) return 0;
    vector<unordered_map<int, int>> lockers(n + 1);

    for (int t = 0; t < q; ++t) {
        int op = 0, i = 0, j = 0;
        cin >> op >> i >> j;
        if (op == 1) {
            int k = 0;
            cin >> k;
            // TODO: 存入或清空 (k == 0)
            (void)k;
        } else {
            // TODO: 查询 lockers[i] 中第 j 格的值（不存在输出 0）
            cout << 0 << '\n';
        }
    }
    (void)lockers;
    return 0;
}
