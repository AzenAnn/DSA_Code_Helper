// @ds-problem: 06_tree_binary_tree/P37_lc113_path_sum_ii
#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    long long target = 0;
    if (!(cin >> n >> target)) {
        return 0;
    }
    vector<long long> val(n + 1, 0);
    vector<int> lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    // TODO: 按先序叶子顺序输出所有权值和等于 target 的根到叶子路径（无解输出 NONE）
    return 0;
}
