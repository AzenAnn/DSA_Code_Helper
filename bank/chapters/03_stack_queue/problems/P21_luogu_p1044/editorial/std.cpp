#include <iostream>
#include <vector>
using namespace std;

long long countStackSequences(int n) {
    vector<long long> f(n + 1, 0);
    f[0] = 1;
    for (int i = 1; i <= n; ++i) {
        for (int j = 0; j < i; ++j) {
            f[i] += f[j] * f[i - 1 - j];
        }
    }
    return f[n];
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    cout << countStackSequences(n) << '\n';
    return 0;
}
