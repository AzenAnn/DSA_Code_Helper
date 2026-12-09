// @ds-problem: 01_stl_simulation/P12_group_anagrams
#include <algorithm>
#include <iostream>
#include <map>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<string> words(n);
    for (int i = 0; i < n; ++i) {
        cin >> words[i];
    }

    // TODO: 将字母异位词分组，组内升序、组间按首词升序输出
    return 0;
}
