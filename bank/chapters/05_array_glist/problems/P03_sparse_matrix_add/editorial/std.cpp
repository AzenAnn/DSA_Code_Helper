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

    vector<Triple> C;
    C.reserve(static_cast<size_t>(ta + tb));

    int i = 0, j = 0;
    while (i < ta && j < tb) {
        if (A[i].r < B[j].r || (A[i].r == B[j].r && A[i].c < B[j].c)) {
            C.push_back(A[i++]);
        } else if (B[j].r < A[i].r || (B[j].r == A[i].r && B[j].c < A[i].c)) {
            C.push_back(B[j++]);
        } else {
            long long sum = A[i].v + B[j].v;
            if (sum != 0) {
                C.push_back({A[i].r, A[i].c, sum});
            }
            ++i;
            ++j;
        }
    }
    while (i < ta) C.push_back(A[i++]);
    while (j < tb) C.push_back(B[j++]);

    cout << rows << ' ' << cols << ' ' << C.size() << '\n';
    for (const auto& t : C) {
        cout << t.r << ' ' << t.c << ' ' << t.v << '\n';
    }
    return 0;
}
