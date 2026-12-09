// @ds-problem: 06_tree_binary_tree/P28_lc637_average_of_levels_in_b
#include <iomanip>
#include <iostream>
#include <queue>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<long long> val(n + 1, 0);
    vector<int> lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    // TODO: 按层 BFS 统计每层权值平均值，保留 5 位小数输出
    return 0;
}
