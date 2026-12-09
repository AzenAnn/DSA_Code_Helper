// @ds-problem: 06_tree_binary_tree/P33_lc100_same_tree
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n1 = 0;
    if (!(cin >> n1)) {
        return 0;
    }
    vector<int> v1(n1 + 1, 0), l1(n1 + 1, 0), r1(n1 + 1, 0);
    for (int i = 1; i <= n1; ++i) {
        cin >> v1[i] >> l1[i] >> r1[i];
    }

    int n2 = 0;
    cin >> n2;
    vector<int> v2(n2 + 1, 0), l2(n2 + 1, 0), r2(n2 + 1, 0);
    for (int i = 1; i <= n2; ++i) {
        cin >> v2[i] >> l2[i] >> r2[i];
    }

    // TODO: 判断两棵二叉树是否相同，输出 YES 或 NO
    return 0;
}
