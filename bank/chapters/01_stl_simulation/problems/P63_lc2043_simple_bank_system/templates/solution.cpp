// @ds-problem: 01_stl_simulation/P63_lc2043_simple_bank_system
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, q = 0;
    if (!(cin >> n >> q)) return 0;
    vector<long long> bal(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> bal[i];
    }

    // TODO: 解析并执行 q 条 TRANSFER / DEPOSIT / WITHDRAW 指令
    for (int i = 0; i < q; ++i) {
        string op;
        cin >> op;
        if (op == "TRANSFER") {
            int a1 = 0, a2 = 0;
            long long m = 0;
            cin >> a1 >> a2 >> m;
            (void)a1; (void)a2; (void)m;
        } else {
            int a = 0;
            long long m = 0;
            cin >> a >> m;
            (void)a; (void)m;
        }
    }
    return 0;
}
