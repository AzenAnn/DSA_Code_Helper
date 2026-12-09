#include <iostream>
#include <vector>

using namespace std;

static constexpr long long MOD = 1000000007LL;

using Matrix = vector<vector<long long>>;

Matrix matMul(const Matrix& a, const Matrix& b, int n) {
    Matrix c(n, vector<long long>(n, 0));
    for (int i = 0; i < n; ++i) {
        for (int k = 0; k < n; ++k) {
            long long aik = a[i][k];
            if (aik == 0) {
                continue;
            }
            for (int j = 0; j < n; ++j) {
                c[i][j] = (c[i][j] + aik * b[k][j]) % MOD;
            }
        }
    }
    return c;
}

Matrix matPow(Matrix base, long long exp, int n) {
    Matrix res(n, vector<long long>(n, 0));
    for (int i = 0; i < n; ++i) {
        res[i][i] = 1;
    }
    while (exp > 0) {
        if (exp & 1LL) {
            res = matMul(res, base, n);
        }
        exp >>= 1;
        if (exp > 0) {
            base = matMul(base, base, n);
        }
    }
    return res;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    long long k = 0;
    if (!(cin >> n >> k)) {
        return 0;
    }
    Matrix a(n, vector<long long>(n, 0));
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            long long x = 0;
            cin >> x;
            a[i][j] = ((x % MOD) + MOD) % MOD;
        }
    }

    Matrix ans = matPow(a, k, n);
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            if (j > 0) {
                cout << ' ';
            }
            cout << ans[i][j];
        }
        cout << '\n';
    }
    return 0;
}
