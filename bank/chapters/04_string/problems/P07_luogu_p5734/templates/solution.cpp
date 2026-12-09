// @ds-problem: 04_string/P07_luogu_p5734
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q;
    string s;
    if (!(cin >> q >> s)) return 0;

    // TODO: 依次处理 4 类字符串操作并输出结果
    for (int i = 0; i < q; ++i) {
        int op;
        cin >> op;
        if (op == 1 || op == 4) {
            string t;
            cin >> t;
            (void)t;
        } else if (op == 2) {
            int a, b;
            cin >> a >> b;
            (void)a;
            (void)b;
        } else if (op == 3) {
            int a;
            string t;
            cin >> a >> t;
            (void)a;
            (void)t;
        }
    }
    return 0;
}
