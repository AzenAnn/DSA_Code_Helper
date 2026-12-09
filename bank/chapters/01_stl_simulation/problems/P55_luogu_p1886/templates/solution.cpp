// @ds-problem: 01_stl_simulation/P55_luogu_p1886
#include <deque>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    // TODO: 分别求每个长度为 k 的滑动窗口的最小值与最大值并分两行输出
    (void)k;
    return 0;
}
