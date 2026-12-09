#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0, n = 0;
    if (!(cin >> m >> n)) {
        return 0;
    }
    vector<int> A(m + n, 0);
    for (int i = 0; i < m; i++) {
        cin >> A[i];
    }
    vector<int> B(n, 0);
    for (int j = 0; j < n; j++) {
        cin >> B[j];
    }

    int i = m - 1;
    int j = n - 1;
    int tail = m + n - 1;
    while (i >= 0 && j >= 0) {
        if (A[i] >= B[j]) {
            A[tail--] = A[i--];
        } else {
            A[tail--] = B[j--];
        }
    }
    while (j >= 0) {
        A[tail--] = B[j--];
    }

    for (int k = 0; k < m + n; k++) {
        if (k > 0) {
            cout << ' ';
        }
        cout << A[k];
    }
    cout << '\n';
    return 0;
}
