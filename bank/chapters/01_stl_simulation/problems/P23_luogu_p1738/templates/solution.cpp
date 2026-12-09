// @ds-problem: 01_stl_simulation/P23_luogu_p1738
#include <iostream>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<string> paths(n);
    for (int i = 0; i < n; i++) {
        cin >> paths[i];
    }

    // TODO: 切分路径并维护目录树或前缀集合，逐行输出累计建立的文件夹总数
    return 0;
}
