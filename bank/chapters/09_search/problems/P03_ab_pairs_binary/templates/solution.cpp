// @ds-problem: 09_search/P03_ab_pairs_binary
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    long long c = 0;
    if (!(cin >> n >> c)) {
        return 0;
    }
    vector<long long> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    // TODO: 统计满足 a[i] - a[j] == c 的有序下标对 (i, j) 个数并输出（long long）
    long long ans = 0;
    (void)a;
    (void)c;
    cout << ans << '\n';
    return 0;
}
