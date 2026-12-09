#include <iostream>
#include <string>
#include <vector>
using namespace std;

class LinearProbingHashSet {
   private:
    static constexpr int CAP = 65537;
    enum State : unsigned char { EMPTY = 0, OCCUPIED = 1, DELETED = 2 };

    vector<int> keys_;
    vector<State> state_;

    int hash_idx(int key) const {
        return key % CAP;
    }

   public:
    LinearProbingHashSet() : keys_(CAP, 0), state_(CAP, EMPTY) {}

    void add(int key) {
        int h = hash_idx(key);
        int first_del = -1;
        for (int step = 0; step < CAP; step++) {
            int pos = (h + step) % CAP;
            if (state_[pos] == EMPTY) {
                int target = (first_del != -1) ? first_del : pos;
                keys_[target] = key;
                state_[target] = OCCUPIED;
                return;
            }
            if (state_[pos] == OCCUPIED && keys_[pos] == key) {
                return;
            }
            if (state_[pos] == DELETED && first_del == -1) {
                first_del = pos;
            }
        }
        if (first_del != -1) {
            keys_[first_del] = key;
            state_[first_del] = OCCUPIED;
        }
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

    bool contains(int key) const {
        int h = hash_idx(key);
        for (int step = 0; step < CAP; step++) {
            int pos = (h + step) % CAP;
            if (state_[pos] == EMPTY) {
                return false;
            }
            if (state_[pos] == OCCUPIED && keys_[pos] == key) {
                return true;
            }
        }
        return false;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q = 0;
    if (!(cin >> q)) {
        return 0;
    }

    LinearProbingHashSet st;
    while (q--) {
        string op;
        int k = 0;
        cin >> op >> k;
        if (op == "add") {
            st.add(k);
        } else if (op == "remove") {
            st.remove(k);
        } else if (op == "contains") {
            cout << (st.contains(k) ? "true" : "false") << '\n';
        }
    }
    return 0;
}
