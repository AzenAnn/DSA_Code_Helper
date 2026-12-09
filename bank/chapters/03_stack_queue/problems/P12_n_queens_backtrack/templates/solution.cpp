// @ds-problem: 03_stack_queue/P12_n_queens_backtrack
#include <iostream>
#include <vector>
using namespace std;

void solveNQueens(int n, vector<vector<int>> &firstThree, long long &totalCount) {
    // TODO: 按行回溯搜索，按字典序收集前 3 个合法解（1-based 列号）并统计总解数
    (void)n;
    firstThree.clear();
    totalCount = 0;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;

    vector<vector<int>> firstThree;
    long long totalCount = 0;
    solveNQueens(n, firstThree, totalCount);

    for (const auto &sol : firstThree) {
        for (int i = 0; i < n; ++i) {
            cout << sol[i] << (i + 1 < n ? ' ' : '\n');
        }
    }
    cout << totalCount << '\n';
    return 0;
}
