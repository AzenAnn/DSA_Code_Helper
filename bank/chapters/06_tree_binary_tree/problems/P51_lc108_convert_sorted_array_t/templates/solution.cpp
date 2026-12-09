// @ds-problem: 06_tree_binary_tree/P51_lc108_convert_sorted_array_t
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
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) {
        cin >> nums[i];
    }

    // TODO: 折半构造高度平衡 BST（mid = l + (r - l) / 2），输出先序遍历与树高
    return 0;
}
