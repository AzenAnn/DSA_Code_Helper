#include <iostream>
using namespace std;

int findTheWinner(int n, int k) {
    int ans = 0; // 0-indexed winner for 1 person
    for (int i = 2; i <= n; ++i) {
        ans = (ans + k) % i;
    }
    return ans + 1;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, k;
    if (!(cin >> n >> k)) return 0;
    cout << findTheWinner(n, k) << '\n';
    return 0;
}
