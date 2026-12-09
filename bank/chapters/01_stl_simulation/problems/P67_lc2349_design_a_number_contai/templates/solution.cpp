// @ds-problem: 01_stl_simulation/P67_lc2349_design_a_number_contai
#include <iostream>
#include <set>
#include <string>
#include <unordered_map>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q = 0;
    if (!(cin >> q)) return 0;

    // TODO: 维护 index -> number 与 number -> 有序下标集合，处理 CHANGE / FIND
    for (int i = 0; i < q; ++i) {
        string op;
        cin >> op;
        if (op == "CHANGE") {
            int idx = 0, num = 0;
            cin >> idx >> num;
            (void)idx; (void)num;
        } else {
            int num = 0;
            cin >> num;
            (void)num;
        }
    }
    return 0;
}
