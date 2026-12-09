// @ds-problem: 08_sort/P10_luogu_p1908
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    // TODO: 使用归并排序分治（或离散化 + 树状数组）统计逆序对总数并输出（注意 long long）
    (void)a;

    return 0;
}
