// @ds-problem: 03_stack_queue/P12_n_queens_backtrack
#include <iostream>
#include <vector>
using namespace std;

namespace {

int gN = 0;
int gAllMask = 0;
long long gTotal = 0;
vector<int> gPath;
vector<vector<int>> gFirstThree;

void dfsCount(int colMask, int d1Mask, int d2Mask) {
    if (colMask == gAllMask) {
        ++gTotal;
        return;
    }
    int avail = gAllMask & ~(colMask | d1Mask | d2Mask);
    while (avail != 0) {
        int bit = avail & -avail;
        avail ^= bit;
        dfsCount(colMask | bit, (d1Mask | bit) << 1, (d2Mask | bit) >> 1);
    }
}

void dfsCollect(int row, int colMask, int d1Mask, int d2Mask) {
    if (row == gN) {
        ++gTotal;
        if (gFirstThree.size() < 3) {
            gFirstThree.push_back(gPath);
        }
        return;
    }
    if (gFirstThree.size() == 3) {
        dfsCount(colMask, d1Mask, d2Mask);
        return;
    }
    int avail = gAllMask & ~(colMask | d1Mask | d2Mask);
    for (int c = 0; c < gN; ++c) {
        int bit = 1 << c;
        if ((avail & bit) != 0) {
            gPath[row] = c + 1;
            dfsCollect(row + 1, colMask | bit, (d1Mask | bit) << 1, (d2Mask | bit) >> 1);
        }
    }
}

}  // namespace

void solveNQueens(int n, vector<vector<int>> &firstThree, long long &totalCount) {
    gN = n;
    gAllMask = (1 << n) - 1;
    gTotal = 0;
    gPath.assign(n, 0);
    gFirstThree.clear();

    dfsCollect(0, 0, 0, 0);

    firstThree = gFirstThree;
    totalCount = gTotal;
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
