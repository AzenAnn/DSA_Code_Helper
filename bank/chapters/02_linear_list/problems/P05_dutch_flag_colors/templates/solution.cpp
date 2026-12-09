// @ds-problem: 02_linear_list/P05_dutch_flag_colors
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    // TODO: 使用三指针 (low, mid, high) 原地一趟完成 0/1/2 划分并输出
    (void)a;
    return 0;
}
