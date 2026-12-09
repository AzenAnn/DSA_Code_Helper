// @ds-problem: 01_stl_simulation/P27_luogu_p1104
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Person {
    string name;
    int y = 0;
    int m = 0;
    int d = 0;
    int idx = 0;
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

    // TODO: 按出生日期从早到晚排序，同生日者按输入序号降序排序并输出姓名
    return 0;
}
