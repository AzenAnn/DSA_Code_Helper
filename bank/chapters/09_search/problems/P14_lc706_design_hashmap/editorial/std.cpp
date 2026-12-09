#include <iostream>
#include <string>
#include <vector>
using namespace std;

class LinearProbingHashMap {
   private:
    static constexpr int CAP = 65537;  // 大于 4 * max_q 的质数表长
    enum State : unsigned char { EMPTY = 0, OCCUPIED = 1, DELETED = 2 };

    vector<int> keys_;
    vector<int> vals_;
    vector<State> state_;

    int hash_idx(int key) const {
        return key % CAP;
    }

   public:
    LinearProbingHashMap() : keys_(CAP, 0), vals_(CAP, 0), state_(CAP, EMPTY) {}

    void put(int key, int val) {
        int h = hash_idx(key);
        int first_del = -1;
        for (int step = 0; step < CAP; step++) {
            int pos = (h + step) % CAP;
            if (state_[pos] == EMPTY) {
                int target = (first_del != -1) ? first_del : pos;
                keys_[target] = key;
                vals_[target] = val;
                state_[target] = OCCUPIED;
                return;
            }
            if (state_[pos] == OCCUPIED && keys_[pos] == key) {
                vals_[pos] = val;
                return;
            }
            if (state_[pos] == DELETED && first_del == -1) {
                first_del = pos;
            }
        }
        if (first_del != -1) {
            keys_[first_del] = key;
            vals_[first_del] = val;
            state_[first_del] = OCCUPIED;
        }
    }

    int get(int key) const {
        int h = hash_idx(key);
        for (int step = 0; step < CAP; step++) {
            int pos = (h + step) % CAP;
            if (state_[pos] == EMPTY) {
                return -1;
            }
            if (state_[pos] == OCCUPIED && keys_[pos] == key) {
                return vals_[pos];
            }
        }
        return -1;
    }

    void remove(int key) {
        int h = hash_idx(key);
        for (int step = 0; step < CAP; step++) {
            int pos = (h + step) % CAP;
            if (state_[pos] == EMPTY) {
                return;
            }
            if (state_[pos] == OCCUPIED && keys_[pos] == key) {
                state_[pos] = DELETED;
                return;
            }
        }
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q = 0;
    if (!(cin >> q)) {
        return 0;
    }

    LinearProbingHashMap mp;
    while (q--) {
        string op;
        cin >> op;
        if (op == "put") {
            int k = 0, v = 0;
            cin >> k >> v;
            mp.put(k, v);
        } else if (op == "get") {
            int k = 0;
            cin >> k;
            cout << mp.get(k) << '\n';
        } else if (op == "remove") {
            int k = 0;
            cin >> k;
            mp.remove(k);
        }
    }
    return 0;
}
