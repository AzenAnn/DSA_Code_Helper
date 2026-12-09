// @ds-problem: 04_string/P01_kmp_match
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string S, T;
    if (!(cin >> S >> T)) return 0;

    int n = (int)S.size();
    int m = (int)T.size();

    // 计算 next[0..m]：前 m 位用于输出与失配回退，next[m] 用于匹配成功后继续找重叠匹配
    vector<int> nxt(m + 1);
    nxt[0] = -1;
    int i = 0, k = -1;
    while (i < m) {
        if (k == -1 || T[i] == T[k]) {
            nxt[++i] = ++k;
        } else {
            k = nxt[k];
        }
    }

    for (int idx = 0; idx < m; idx++) {
        cout << nxt[idx] << (idx + 1 < m ? ' ' : '\n');
    }

    vector<int> pos;
    int si = 0, tj = 0;
    while (si < n) {
        if (tj == -1 || S[si] == T[tj]) {
            si++;
            tj++;
        } else {
            tj = nxt[tj];
        }
        if (tj == m) {
            pos.push_back(si - m);
            tj = nxt[m];
        }
    }

    if (pos.empty()) {
        cout << -1 << '\n';
    } else {
        for (size_t idx = 0; idx < pos.size(); idx++) {
            cout << pos[idx] << (idx + 1 < pos.size() ? ' ' : '\n');
        }
    }
    return 0;
}
