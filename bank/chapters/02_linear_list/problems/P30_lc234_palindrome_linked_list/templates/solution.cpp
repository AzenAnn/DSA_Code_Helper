// @ds-problem: 02_linear_list/P30_lc234_palindrome_linked_list
#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

bool isPalindrome(ListNode* head) {
    // TODO: 尝试使用 O(n) 时间、O(1) 额外空间判断单链表是否回文
    (void)head;
    return false;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    // TODO: 建表、调用 isPalindrome 并输出 YES 或 NO
    (void)n;
    return 0;
}
