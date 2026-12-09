// @ds-problem: 02_linear_list/P26_lc82_remove_duplicates_from
#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

ListNode* deleteDuplicates(ListNode* head) {
    // TODO: 删除所有值重复的结点，只保留原链表中唯一出现的值
    return head;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    // TODO: 建表、调用 deleteDuplicates 并按格式输出（空表输出 EMPTY）
    (void)n;
    return 0;
}
