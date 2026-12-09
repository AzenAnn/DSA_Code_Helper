// @ds-problem: 03_stack_queue/P06_circular_queue_ops
#include <iostream>
#include <string>
#include <vector>
using namespace std;

class CircularQueue {
private:
    vector<int> buf;
    int cap;
    int head;
    int tail;

public:
    explicit CircularQueue(int k) : buf(k + 1, 0), cap(k + 1), head(0), tail(0) {}

    bool empty() const {
        return head == tail;
    }

    bool full() const {
        return (tail + 1) % cap == head;
    }

    bool enqueue(int x) {
        if (full()) return false;
        buf[tail] = x;
        tail = (tail + 1) % cap;
        return true;
    }

    bool dequeue() {
        if (empty()) return false;
        head = (head + 1) % cap;
        return true;
    }

    int front() const {
        if (empty()) return -1;
        return buf[head];
    }

    int rear() const {
        if (empty()) return -1;
        return buf[(tail - 1 + cap) % cap];
    }

    int size() const {
        return (tail - head + cap) % cap;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int k, q;
    if (!(cin >> k >> q)) return 0;
    CircularQueue cq(k);
    while (q--) {
        string op;
        cin >> op;
        if (op == "ENQUEUE") {
            int x;
            cin >> x;
            cout << (cq.enqueue(x) ? "OK" : "FULL") << '\n';
        } else if (op == "DEQUEUE") {
            cout << (cq.dequeue() ? "OK" : "EMPTY") << '\n';
        } else if (op == "FRONT") {
            cout << cq.front() << '\n';
        } else if (op == "REAR") {
            cout << cq.rear() << '\n';
        } else if (op == "SIZE") {
            cout << cq.size() << '\n';
        }
    }
    return 0;
}
