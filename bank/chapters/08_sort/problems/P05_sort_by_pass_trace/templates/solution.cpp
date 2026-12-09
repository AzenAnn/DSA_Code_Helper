// @ds-problem: 08_sort/P05_sort_by_pass_trace
#include <iostream>
#include <string>
#include <vector>
using namespace std;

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

    // TODO: 根据 mode ("INSERT" 或 "SHELL") 按趟执行排序并输出每趟结果
    if (mode == "SHELL") {
        int k = 0;
        cin >> k;
        vector<int> gaps(k);
        for (int i = 0; i < k; i++) {
            cin >> gaps[i];
        }
        (void)gaps;
    }
    (void)a;

    return 0;
}
