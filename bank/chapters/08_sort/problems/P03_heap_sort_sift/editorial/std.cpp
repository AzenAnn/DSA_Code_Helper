// @ds-problem: 08_sort/P03_heap_sort_sift
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

void sift(vector<int>& R, int p, int q) {
    int i = p;
    int j = 2 * i;
    R[0] = R[p];
    while (j <= q) {
        if (j < q && R[j] < R[j + 1]) {
            j++;
        }
        if (R[0] >= R[j]) {
            break;
        }
        R[i] = R[j];
        i = j;
        j = 2 * i;
    }
    R[i] = R[0];
}

void printSeq(const vector<int>& R, int n) {
    for (int i = 1; i <= n; i++) {
        if (i > 1) {
            cout << ' ';
        }
        cout << R[i];
    }
    cout << '\n';
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> R(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        cin >> R[i];
    }

    for (int i = n / 2; i >= 1; i--) {
        sift(R, i, n);
    }
    printSeq(R, n);

    for (int i = n; i >= 2; i--) {
        swap(R[1], R[i]);
        sift(R, 1, i - 1);
    }
    printSeq(R, n);
    return 0;
}
