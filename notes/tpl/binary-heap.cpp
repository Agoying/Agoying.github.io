#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

// 堆的下标从 1 开始
vector<int> num;
int sz = 0;

// 上浮操作
void up(int idx) {
    while (idx > 1 && num[idx] < num[idx / 2]) {
        swap(num[idx], num[idx / 2]);
        idx /= 2;
    }
}

// 下沉操作
void down(int idx) {
    while (2 * idx <= sz) {
        int child = 2 * idx;
        if (child + 1 <= sz && num[child + 1] < num[child]) {
            child++;
        }
        if (num[idx] <= num[child]) {
            break;
        }
        swap(num[idx], num[child]);
        idx = child;
    }
}

// 插入操作
void insert(int x) {
    num.push_back(x);
    sz++;
    up(sz);
}

// 删除最小数
void del() {
    num[1] = num[sz];
    num.pop_back();
    sz--;
    down(1);
}

int main() {
    int n;
    cin >> n;

    num.push_back(0);

    while (n--) {
        int op;
        cin >> op;

        if (op == 1) {
            int x;
            cin >> x;
            insert(x);
        } else if (op == 2) {
            cout << num[1] << endl;
        } else if (op == 3) {
            if (sz > 0) del();
        }
    }

    return 0;
}
