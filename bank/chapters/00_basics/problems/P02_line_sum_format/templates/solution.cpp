// @ds-problem: 00_basics/P02_line_sum_format
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    string line;
    getline(cin, line);  // 吃掉第一行末尾残留的换行符

    cout << fixed << setprecision(2);
    for (int i = 0; i < n; i++) {
        getline(cin, line);
        // TODO: 使用 stringstream 切分 line 中的所有整数，统计 cnt、sum、avg 并输出
    }
    return 0;
}
