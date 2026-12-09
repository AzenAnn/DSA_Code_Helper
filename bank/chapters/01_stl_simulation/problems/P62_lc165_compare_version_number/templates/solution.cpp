// @ds-problem: 01_stl_simulation/P62_lc165_compare_version_number
#include <iostream>
#include <sstream>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) return 0;
    while (T--) {
        string v1, v2;
        cin >> v1 >> v2;
        // TODO: 按 '.' 切分并比较版本号，输出 -1 / 0 / 1
        (void)v1;
        (void)v2;
    }
    return 0;
}
