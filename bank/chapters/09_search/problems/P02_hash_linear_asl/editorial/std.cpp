// @ds-problem: 09_search/P02_hash_linear_asl
#include <iomanip>
#include <iostream>
#include <vector>
using namespace std;

const int EMPTY = -1;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0, p = 0, n = 0;
    if (!(cin >> m >> p >> n)) {
        return 0;
    }

    vector<int> slot(m, EMPTY);
    long long succSum = 0;
    for (int idx = 0; idx < n; idx++) {
        int key = 0;
        cin >> key;
        int d = key % p;
        for (int i = 0; i < m; i++) {
            int pos = (d + i) % m;
            if (slot[pos] == EMPTY) {
                slot[pos] = key;
                succSum += (i + 1);
                break;
            }
        }
    }

    long long failSum = 0;
    for (int d = 0; d < p; d++) {
        int cmp = 0;
        for (int i = 0; i < m; i++) {
            cmp++;
            if (slot[(d + i) % m] == EMPTY) {
                break;
            }
        }
        failSum += cmp;
    }

    for (int i = 0; i < m; i++) {
        if (i > 0) {
            cout << ' ';
        }
        if (slot[i] == EMPTY) {
            cout << '-';
        } else {
            cout << slot[i];
        }
    }
    cout << '\n';

    double aslSucc = static_cast<double>(succSum) / static_cast<double>(n);
    double aslFail = static_cast<double>(failSum) / static_cast<double>(p);
    cout << fixed << setprecision(2) << aslSucc << ' ' << aslFail << '\n';
    return 0;
}
