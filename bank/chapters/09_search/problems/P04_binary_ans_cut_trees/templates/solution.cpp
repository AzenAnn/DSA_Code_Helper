// @ds-problem: 09_search/P04_binary_ans_cut_trees
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    long long m = 0;
    if (!(cin >> n >> m)) {
        return 0;
    }
    vector<long long> h(n);
    for (int i = 0; i < n; i++) {
        cin >> h[i];
    }

    // TODO: 二分答案求最大整数锯片高度 H，使 sum(max(0, h[i] - H)) >= m（注意 long long 累加）
    (void)h;
    (void)m;
    cout << 0 << '\n';
    return 0;
}
