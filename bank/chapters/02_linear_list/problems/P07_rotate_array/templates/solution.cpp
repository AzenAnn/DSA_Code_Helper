// @ds-problem: 02_linear_list/P07_rotate_array
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    long long p = 0;
    if (!(cin >> n >> p)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    // TODO: 先对 p 取模，再使用三次原地翻转实现 O(n) 时间 O(1) 空间的循环左移并输出
    (void)p;
    (void)a;
    return 0;
}
