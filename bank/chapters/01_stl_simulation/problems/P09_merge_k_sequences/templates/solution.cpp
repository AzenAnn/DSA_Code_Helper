// @ds-problem: 01_stl_simulation/P09_merge_k_sequences
#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<long long> a(n), b(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    for (int i = 0; i < n; ++i) cin >> b[i];

    // TODO: 使用小顶堆求最小的 n 个 A[i] + B[j] 并升序输出
    return 0;
}
