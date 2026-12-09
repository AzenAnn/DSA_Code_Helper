#include <iostream>
#include <sstream>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

static void strip_cr(string& s) {
    if (!s.empty() && s.back() == '\r') s.pop_back();
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string pattern, line;
    if (!getline(cin, pattern)) return 0;
    if (!getline(cin, line)) return 0;
    strip_cr(pattern);
    strip_cr(line);

    vector<string> words;
    istringstream iss(line);
    string w;
    while (iss >> w) {
        words.push_back(w);
    }

    if (words.size() != pattern.size()) {
        cout << "false\n";
        return 0;
    }

    unordered_map<char, string> c2w;
    unordered_map<string, char> w2c;
    for (size_t i = 0; i < pattern.size(); ++i) {
        char c = pattern[i];
        const string& word = words[i];
        auto it1 = c2w.find(c);
        if (it1 != c2w.end() && it1->second != word) {
            cout << "false\n";
            return 0;
        }
        auto it2 = w2c.find(word);
        if (it2 != w2c.end() && it2->second != c) {
            cout << "false\n";
            return 0;
        }
        c2w[c] = word;
        w2c[word] = c;
    }

    cout << "true\n";
    return 0;
}
