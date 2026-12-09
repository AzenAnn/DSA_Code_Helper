// @ds-problem: 09_search/P02_hash_linear_asl
#include <iomanip>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0, p = 0, n = 0;
    if (!(cin >> m >> p >> n)) {
        return 0;
    }
    vector<int> keys(n);
    for (int i = 0; i < n; i++) {
        cin >> keys[i];
    }

    // TODO:
    // 1. 使用 H(key) = key % p 与线性探测 (d + i) % m 建表（空槽标记为 -1）
    // 2. 第 1 行输出 0..m-1 各槽位（空槽输出 '-'）
    // 3. 第 2 行输出保留 2 位小数的 ASL_succ 和 ASL_fail（失败分母为 p）

    return 0;
}
