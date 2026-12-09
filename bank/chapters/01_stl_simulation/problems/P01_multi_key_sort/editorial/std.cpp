// @ds-problem: 01_stl_simulation/P01_multi_key_sort
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Student {
    string id;
    string name;
    int cn = 0;
    int math = 0;
    int eng = 0;
    int total = 0;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) return 0;
    vector<Student> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i].id >> a[i].name >> a[i].cn >> a[i].math >> a[i].eng;
        a[i].total = a[i].cn + a[i].math + a[i].eng;
    }

    sort(a.begin(), a.end(), [](const Student &x, const Student &y) {
        if (x.total != y.total) return x.total > y.total;
        if (x.cn != y.cn) return x.cn > y.cn;
        return x.id < y.id;
    });

    int rank = 0;
    for (int i = 0; i < n; i++) {
        if (i == 0 || a[i].total != a[i - 1].total) {
            rank = i + 1;
        }
        if (rank > k) break;
        cout << rank << ' ' << a[i].id << ' ' << a[i].name << ' '
             << a[i].total << ' ' << a[i].cn << '\n';
    }
    return 0;
}
