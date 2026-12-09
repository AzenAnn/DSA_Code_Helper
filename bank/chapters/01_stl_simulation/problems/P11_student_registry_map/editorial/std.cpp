// @ds-problem: 01_stl_simulation/P11_student_registry_map
#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;

    map<string, int> mp;
    for (int i = 0; i < n; ++i) {
        int op = 0;
        cin >> op;
        if (op == 1) {
            string name;
            int score = 0;
            cin >> name >> score;
            mp[name] = score;
            cout << "OK\n";
        } else if (op == 2) {
            string name;
            cin >> name;
            auto it = mp.find(name);
            if (it == mp.end()) {
                cout << "Not found\n";
            } else {
                cout << it->second << '\n';
            }
        } else if (op == 3) {
            string name;
            cin >> name;
            auto it = mp.find(name);
            if (it == mp.end()) {
                cout << "Not found\n";
            } else {
                mp.erase(it);
                cout << "Deleted successfully\n";
            }
        } else if (op == 4) {
            cout << mp.size() << '\n';
        }
    }
    return 0;
}
