// @ds-problem: 04_string/P09_lc28_find_the_index_of_the
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string haystack, needle;
    if (!(cin >> haystack >> needle)) return 0;

    // TODO: 使用 BF 或 KMP 算法找出 needle 在 haystack 中首次出现的 0-based 下标，不存在输出 -1
    (void)haystack;
    (void)needle;
    return 0;
}
