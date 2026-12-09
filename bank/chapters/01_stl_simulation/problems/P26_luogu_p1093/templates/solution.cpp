// @ds-problem: 01_stl_simulation/P26_luogu_p1093
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct Student {
    int id = 0;
    int cn = 0;
    int total = 0;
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

    // TODO: 按总分降序、语文降序、学号升序排序，输出前 5 名的学号与总分
    return 0;
}
