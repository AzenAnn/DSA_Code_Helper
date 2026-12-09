// @ds-problem: 08_sort/P09_lcci_10_01_sorted_merge_lcci
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0, n = 0;
    if (!(cin >> m >> n)) {
        return 0;
    }
    vector<int> A(m + n, 0);
    for (int i = 0; i < m; i++) {
        cin >> A[i];
    }
    vector<int> B(n, 0);
    for (int j = 0; j < n; j++) {
        cin >> B[j];
    }

    // TODO: 使用逆向双指针将 B 原地合并进 A，并输出合并后的 m + n 个整数
    (void)A;
    (void)B;

    return 0;
}
