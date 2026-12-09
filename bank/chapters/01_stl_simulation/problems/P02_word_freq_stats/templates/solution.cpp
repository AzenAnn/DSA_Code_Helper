// @ds-problem: 01_stl_simulation/P02_word_freq_stats
#include <algorithm>
#include <cctype>
#include <iostream>
#include <map>
#include <string>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int k = 0;
    if (!(cin >> k)) return 0;
    string line;
    getline(cin, line);  // 吃掉第一行换行符

    map<string, int> freq;
    // TODO: 读至 EOF，按非字母切分并转小写统计词频，按频次降序/字典序升序输出前 k 个
    (void)freq;
    return 0;
}
