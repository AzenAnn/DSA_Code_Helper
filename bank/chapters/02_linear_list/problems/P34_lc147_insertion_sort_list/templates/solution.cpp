// @ds-problem: 02_linear_list/P34_lc147_insertion_sort_list
#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    explicit ListNode(int v, ListNode *nxt = nullptr) : val(v), next(nxt) {}
};

ListNode *insertionSortList(ListNode *head) {
    // TODO: 对单链表进行插入排序并返回新的头结点
    return head;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    ListNode dummy(0);
    ListNode *tail = &dummy;
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        tail->next = new ListNode(x);
        tail = tail->next;
    }

    ListNode *sortedHead = insertionSortList(dummy.next);
    bool first = true;
    for (ListNode *p = sortedHead; p != nullptr; p = p->next) {
        if (!first) cout << ' ';
        first = false;
        cout << p->val;
    }
    cout << '\n';

    while (sortedHead != nullptr) {
        ListNode *nxt = sortedHead->next;
        delete sortedHead;
        sortedHead = nxt;
    }
    return 0;
}
