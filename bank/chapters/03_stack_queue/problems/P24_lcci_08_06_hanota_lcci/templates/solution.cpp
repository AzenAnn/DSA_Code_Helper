// @ds-problem: 03_stack_queue/P24_lcci_08_06_hanota_lcci
#include <iostream>
using namespace std;

void hanoi(int n, char src, char aux, char dst) {
    // TODO: 递归（或显式栈）输出将 1..n 号圆盘从 src 经由 aux 移到 dst 的全部步骤
    (void)n;
    (void)src;
    (void)aux;
    (void)dst;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    cout << ((1LL << n) - 1) << '\n';
    hanoi(n, 'A', 'B', 'C');
    return 0;
}
