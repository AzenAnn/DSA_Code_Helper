#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct Student {
    int id;
    int cn;
    int total;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<Student> a(n);
    for (int i = 0; i < n; i++) {
        int cn = 0, ma = 0, en = 0;
        cin >> cn >> ma >> en;
        a[i] = {i + 1, cn, cn + ma + en};
    }

    sort(a.begin(), a.end(), [](const Student& x, const Student& y) {
        if (x.total != y.total) return x.total > y.total;
        if (x.cn != y.cn) return x.cn > y.cn;
        return x.id < y.id;
    });

    for (int i = 0; i < 5 && i < n; i++) {
        cout << a[i].id << ' ' << a[i].total << '\n';
    }
    return 0;
}
