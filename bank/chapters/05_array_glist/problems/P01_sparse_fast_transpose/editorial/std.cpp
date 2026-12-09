// @ds-problem: 05_array_glist/P01_sparse_fast_transpose
#include <iostream>
#include <vector>
using namespace std;

struct Triple {
    int row, col, val;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int rows, cols, t;
    if (!(cin >> rows >> cols >> t)) return 0;

    vector<Triple> a(t);
    for (int i = 0; i < t; i++) {
        cin >> a[i].row >> a[i].col >> a[i].val;
    }

    cout << cols << ' ' << rows << ' ' << t << '\n';
    if (t == 0) return 0;

    vector<int> num(cols + 1, 0);
    for (int p = 0; p < t; p++) {
        num[a[p].col]++;
    }

    vector<int> cpot(cols + 1, 0);
    cpot[1] = 0;
    for (int col = 2; col <= cols; col++) {
        cpot[col] = cpot[col - 1] + num[col - 1];
    }

    vector<Triple> b(t);
    for (int p = 0; p < t; p++) {
        int col = a[p].col;
        int q = cpot[col]++;
        b[q] = {a[p].col, a[p].row, a[p].val};
    }

    for (int p = 0; p < t; p++) {
        cout << b[p].row << ' ' << b[p].col << ' ' << b[p].val << '\n';
    }
    return 0;
}
