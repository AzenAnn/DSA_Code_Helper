// @ds-problem: 01_stl_simulation/P32_luogu_p5726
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
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    // TODO: 去掉一个最高分和一个最低分，计算平均分并保留 2 位小数输出
    return 0;
}
