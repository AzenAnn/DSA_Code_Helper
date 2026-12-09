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

    vector<unordered_map<string, int>> trie;
    trie.reserve(10000);
    trie.emplace_back();  // 0 号节点表示根目录 "/"

    string path;
    for (int i = 0; i < n; i++) {
        cin >> path;
        int cur = 0;
        size_t pos = 1;
        while (pos < path.size()) {
            size_t next_slash = path.find('/', pos);
            if (next_slash == string::npos) {
                next_slash = path.size();
            }
            string name = path.substr(pos, next_slash - pos);
            auto it = trie[cur].find(name);
            if (it == trie[cur].end()) {
                int nid = static_cast<int>(trie.size());
                trie[cur].emplace(move(name), nid);
                trie.emplace_back();
                cur = nid;
            } else {
                cur = it->second;
            }
            pos = next_slash + 1;
        }
        cout << (trie.size() - 1) << '\n';
    }
    return 0;
}
