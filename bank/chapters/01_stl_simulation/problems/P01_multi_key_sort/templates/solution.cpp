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
    int total() const { return cn + math + eng; }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) return 0;
    vector<Student> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i].id >> a[i].name >> a[i].cn >> a[i].math >> a[i].eng;
    }

    // TODO: 编写多关键字排序规则，计算名次并输出前 K 名（含并列）
    return 0;
}
