// @ds-problem: 08_sort/P11_lcr170_shu_zu_zhong_de_ni_x
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> record(n);
    for (int i = 0; i < n; i++) {
        cin >> record[i];
    }

    // TODO: 使用归并排序分治计算交易逆序对总数并输出
    (void)record;

    return 0;
}
