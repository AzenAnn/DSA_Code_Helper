// @ds-problem: 01_stl_simulation/P38_luogu_p5740
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Student {
    string name;
    int cn = 0;
    int math = 0;
    int eng = 0;
    int idx = 0;

    int total() const { return cn + math + eng; }

    bool operator<(const Student& other) const {
        if (total() != other.total()) return total() > other.total();
        return idx < other.idx;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<Student> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i].name >> a[i].cn >> a[i].math >> a[i].eng;
        a[i].idx = i;
    }

    // TODO: 找出总分最高且输入顺序最靠前的学生并输出
    return 0;
}
