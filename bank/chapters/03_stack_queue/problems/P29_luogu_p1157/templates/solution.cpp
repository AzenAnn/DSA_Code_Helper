// @ds-problem: 03_stack_queue/P29_luogu_p1157
#include <iomanip>
#include <iostream>
#include <vector>
using namespace std;

void printCombinations(int n, int r) {
    // TODO: 回溯按字典序输出从 1..n 中选 r 个数的全部组合，每个数占 3 场宽（setw(3)）
    (void)n;
    (void)r;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, r;
    if (!(cin >> n >> r)) return 0;
    printCombinations(n, r);
    return 0;
}
