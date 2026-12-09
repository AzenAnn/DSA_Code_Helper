// @ds-problem: 01_stl_simulation/P57_lc169_majority_element
#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    // TODO: 找出出现次数严格大于 n/2 的多数元素并输出
    return 0;
}
