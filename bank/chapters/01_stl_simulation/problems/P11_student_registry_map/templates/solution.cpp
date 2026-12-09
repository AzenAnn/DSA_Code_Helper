// @ds-problem: 01_stl_simulation/P11_student_registry_map
#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    map<string, int> mp;

    for (int i = 0; i < n; ++i) {
        int op = 0;
        cin >> op;
        // TODO: 实现 1(插入/修改)、2(查询)、3(删除)、4(总数) 四种操作
        (void)op;
    }
    (void)mp;
    return 0;
}
