// @ds-problem: 09_search/P05_binary_ans_split_array
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    int m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }
    vector<long long> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    // TODO: 二分答案 + 贪心分段判定，求不超过 m 段时最大子段和的最小值（long long）
    (void)a;
    (void)m;
    cout << 0 << '\n';
    return 0;
}
