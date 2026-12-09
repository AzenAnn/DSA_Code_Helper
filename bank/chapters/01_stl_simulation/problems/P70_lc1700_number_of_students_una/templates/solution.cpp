// @ds-problem: 01_stl_simulation/P70_lc1700_number_of_students_una
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> students(n), sandwiches(n);
    for (int i = 0; i < n; ++i) cin >> students[i];
    for (int i = 0; i < n; ++i) cin >> sandwiches[i];

    // TODO: 计算无法吃午餐的学生数量并输出
    return 0;
}
