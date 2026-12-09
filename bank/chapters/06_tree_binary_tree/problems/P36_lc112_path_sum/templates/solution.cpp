// @ds-problem: 06_tree_binary_tree/P36_lc112_path_sum
#include <iostream>
#include <utility>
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

    // TODO: 判断是否存在权值和等于 target 的根到叶子路径，输出 YES 或 NO
    return 0;
}
