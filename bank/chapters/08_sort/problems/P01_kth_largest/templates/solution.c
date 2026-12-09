// @ds-problem: 08_sort/P01_kth_largest
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n = 0, k = 0;
    if (scanf("%d %d", &n, &k) != 2) {
        return 0;
    }
    int *a = (int *)malloc((size_t)n * sizeof(int));
    if (!a) {
        return 0;
    }
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &a[i]) != 1) {
            break;
        }
    }

    /* TODO: 使用快速选择（QuickSelect）或小根堆求第 k 大元素并输出 */

    free(a);
    return 0;
}
