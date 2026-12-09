#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Person {
    string name;
    int y;
    int m;
    int d;
    int idx;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<Person> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i].name >> a[i].y >> a[i].m >> a[i].d;
        a[i].idx = i;
    }

    sort(a.begin(), a.end(), [](const Person& x, const Person& y) {
        if (x.y != y.y) return x.y < y.y;
        if (x.m != y.m) return x.m < y.m;
        if (x.d != y.d) return x.d < y.d;
        return x.idx > y.idx;
    });

    for (const auto& p : a) {
        cout << p.name << '\n';
    }
    return 0;
}
