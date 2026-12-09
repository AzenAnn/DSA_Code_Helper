// @ds-problem: 08_sort/P05_sort_by_pass_trace
#include <iostream>
#include <string>
#include <vector>
using namespace std;

static void print_array(const vector<int>& a) {
    for (size_t i = 0; i < a.size(); i++) {
        if (i > 0) {
            cout << ' ';
        }
        cout << a[i];
    }
    cout << '\n';
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string mode;
    int n = 0;
    if (!(cin >> mode >> n)) {
        return 0;
    }
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    if (mode == "INSERT") {
        if (n == 1) {
            print_array(a);
            return 0;
        }
        for (int i = 1; i < n; i++) {
            int key = a[i];
            int j = i;
            while (j > 0 && a[j - 1] > key) {
                a[j] = a[j - 1];
                --j;
            }
            a[j] = key;
            print_array(a);
        }
    } else if (mode == "SHELL") {
        int k = 0;
        cin >> k;
        vector<int> gaps(k);
        for (int i = 0; i < k; i++) {
            cin >> gaps[i];
        }
        for (int d : gaps) {
            for (int i = d; i < n; i++) {
                int key = a[i];
                int j = i;
                while (j >= d && a[j - d] > key) {
                    a[j] = a[j - d];
                    j -= d;
                }
                a[j] = key;
            }
            print_array(a);
        }
    }

    return 0;
}
