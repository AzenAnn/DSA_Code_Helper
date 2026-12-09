// @ds-problem: 06_tree_binary_tree/P12_nary_tree_depth_trav
#include <algorithm>
#include <iostream>
#include <stack>
#include <utility>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }

    vector<int> firstChild(n + 1, 0), nextSibling(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        int c = 0;
        cin >> c;
        int prev = 0;
        for (int j = 0; j < c; ++j) {
            int child = 0;
            cin >> child;
            if (j == 0) {
                firstChild[i] = child;
            } else {
                nextSibling[prev] = child;
            }
            prev = child;
        }
    }

    // TODO: 基于孩子兄弟表示法输出先根遍历、后根遍历、树高和叶子结点个数
    return 0;
}
