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

    // TODO: 使用 num 和 cpot 实现 O(cols + t) 的三元组快速转置
    cout << cols << ' ' << rows << ' ' << t << '\n';
    return 0;
}
