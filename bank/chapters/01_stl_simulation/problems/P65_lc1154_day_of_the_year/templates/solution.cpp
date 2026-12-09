// @ds-problem: 01_stl_simulation/P65_lc1154_day_of_the_year
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) return 0;
    while (T--) {
        string date;
        cin >> date;
        // TODO: 解析 YYYY-MM-DD 并输出当年的第几天
        (void)date;
    }
    return 0;
}
