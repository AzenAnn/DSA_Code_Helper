// @ds-problem: 02_linear_list/P38_lc1823_find_the_winner_of_the
#include <iostream>
using namespace std;

int findTheWinner(int n, int k) {
    // TODO: 求解约瑟夫环问题，返回 1..n 中的获胜者编号
    (void)n;
    (void)k;
    return 1;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, k;
    if (!(cin >> n >> k)) return 0;
    cout << findTheWinner(n, k) << '\n';
    return 0;
}
