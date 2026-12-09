// @ds-problem: 01_stl_simulation/P59_lc290_word_pattern
#include <iostream>
#include <sstream>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string pattern, line;
    if (!getline(cin, pattern)) return 0;
    if (!getline(cin, line)) return 0;

    // TODO: 切分 line 中的单词，判断是否与 pattern 构成双向一一映射，输出 true 或 false
    (void)pattern;
    (void)line;
    return 0;
}
