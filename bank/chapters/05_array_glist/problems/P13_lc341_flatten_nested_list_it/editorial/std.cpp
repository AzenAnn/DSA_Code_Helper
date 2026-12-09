#include <cctype>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

using namespace std;

struct NestedNode {
    bool is_int = false;
    int val = 0;
    vector<int> children;
};

class NestedIterator {
public:
    NestedIterator(const vector<NestedNode>& pool, int root_id) : pool_(pool) {
        stk_.push_back({root_id, 0});
    }

    bool hasNext() {
        while (!stk_.empty()) {
            int u = stk_.back().first;
            int idx = stk_.back().second;
            if (idx >= static_cast<int>(pool_[u].children.size())) {
                stk_.pop_back();
                continue;
            }
            int child = pool_[u].children[idx];
            if (pool_[child].is_int) {
                return true;
            }
            stk_.back().second++;
            stk_.push_back({child, 0});
        }
        return false;
    }

    int next() {
        int u = stk_.back().first;
        int idx = stk_.back().second++;
        int child = pool_[u].children[idx];
        return pool_[child].val;
    }

private:
    const vector<NestedNode>& pool_;
    vector<pair<int, int>> stk_;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) {
        return 0;
    }

    vector<NestedNode> pool;
    pool.reserve(s.size() / 2 + 2);
    pool.push_back(NestedNode{false, 0, {}});  // dummy root 0
    vector<int> parse_stk;
    parse_stk.push_back(0);

    const size_t n = s.size();
    for (size_t i = 0; i < n; ++i) {
        if (s[i] == '[') {
            int id = static_cast<int>(pool.size());
            pool.push_back(NestedNode{false, 0, {}});
            pool[parse_stk.back()].children.push_back(id);
            parse_stk.push_back(id);
        } else if (s[i] == ']') {
            if (parse_stk.size() > 1) {
                parse_stk.pop_back();
            }
        } else if (s[i] == '-' || isdigit(static_cast<unsigned char>(s[i]))) {
            int sign = 1;
            if (s[i] == '-') {
                sign = -1;
                ++i;
            }
            int num = 0;
            while (i < n && isdigit(static_cast<unsigned char>(s[i]))) {
                num = num * 10 + (s[i] - '0');
                ++i;
            }
            --i;
            int id = static_cast<int>(pool.size());
            pool.push_back(NestedNode{true, sign * num, {}});
            pool[parse_stk.back()].children.push_back(id);
        }
    }

    NestedIterator it(pool, 0);
    vector<int> ans;
    while (it.hasNext()) {
        ans.push_back(it.next());
    }

    if (ans.empty()) {
        cout << "EMPTY\n";
    } else {
        for (size_t i = 0; i < ans.size(); ++i) {
            if (i > 0) {
                cout << ' ';
            }
            cout << ans[i];
        }
        cout << '\n';
    }
    return 0;
}
