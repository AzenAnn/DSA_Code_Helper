// @ds-problem: 01_stl_simulation/P40_luogu_b3614
#include <iostream>
#include <stack>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) return 0;
    while (T--) {
        int n = 0;
        cin >> n;
        // TODO: 维护一个 unsigned long long 类型的栈并处理 n 次操作
        for (int i = 0; i < n; i++) {
            string op;
            cin >> op;
            if (op == "push") {
                unsigned long long x = 0;
                cin >> x;
            }
        }
    }
    return 0;
}
