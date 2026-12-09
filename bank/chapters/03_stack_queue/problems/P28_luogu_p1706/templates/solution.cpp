// @ds-problem: 03_stack_queue/P28_luogu_p1706
#include <iomanip>
#include <iostream>
#include <vector>
using namespace std;

void printPermutations(int n) {
    // TODO: 回溯按字典序输出 1..n 的全排列，每个数占 5 场宽（setw(5)）
    (void)n;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    printPermutations(n);
    return 0;
}
