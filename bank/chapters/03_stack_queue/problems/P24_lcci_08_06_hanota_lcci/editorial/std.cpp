#include <iostream>
using namespace std;

void hanoi(int n, char src, char aux, char dst) {
    if (n == 0) return;
    hanoi(n - 1, src, dst, aux);
    cout << "disk " << n << ": " << src << " -> " << dst << '\n';
    hanoi(n - 1, aux, src, dst);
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
