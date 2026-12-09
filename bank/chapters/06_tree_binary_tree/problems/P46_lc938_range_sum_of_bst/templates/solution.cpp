// @ds-problem: 06_tree_binary_tree/P46_lc938_range_sum_of_bst
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    long long low = 0;
    long long high = 0;
    if (!(cin >> n >> low >> high)) {
        return 0;
    }
    vector<long long> val(n + 1);
    vector<int> lc(n + 1), rc(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    // TODO: 计算 BST 中值在 [low, high] 内的结点权值之和（注意使用 long long）
    return 0;
}
