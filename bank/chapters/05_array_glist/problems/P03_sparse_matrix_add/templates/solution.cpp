// @ds-problem: 05_array_glist/P03_sparse_matrix_add
#include <iostream>
#include <vector>
using namespace std;

struct Triple {
    int r;
    int c;
    long long v;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int rows = 0, cols = 0;
    if (!(cin >> rows >> cols)) return 0;

    int ta = 0;
    cin >> ta;
    vector<Triple> A(ta);
    for (int i = 0; i < ta; ++i) {
        cin >> A[i].r >> A[i].c >> A[i].v;
    }

    int tb = 0;
    cin >> tb;
    vector<Triple> B(tb);
    for (int i = 0; i < tb; ++i) {
        cin >> B[i].r >> B[i].c >> B[i].v;
    }

    // TODO: 使用双指针归并 A 和 B，抵消和为 0 的项，输出 rows cols tc 及结果三元组
    (void)rows;
    (void)cols;
    return 0;
}
