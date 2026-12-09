// @ds-problem: 01_stl_simulation/P33_lc1491_average_salary_excludi
#include <algorithm>
#include <iomanip>
#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> salary(n);
    for (int i = 0; i < n; i++) {
        cin >> salary[i];
    }

    // TODO: 去掉最低与最高工资后求平均值并输出（建议 fixed << setprecision(5)）
    return 0;
}
