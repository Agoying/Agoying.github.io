#include <bits/stdc++.h>
using namespace std;
#define endl '\n'
#define ll long long
#define IOS ios::sync_with_stdio(false),cin.tie(0),cout.tie(0)

const int MAXN = 2000001;
int f[MAXN][21], Logn[MAXN + 1];
inline int read(){
	int x=0,f=1;char ch=getchar();
	while (ch<'0'||ch>'9'){if (ch=='-') f=-1;ch=getchar();}
	while (ch>='0'&&ch<='9'){x=x*10+ch-48;ch=getchar();}
	return x*f;
}

void pre(){  // 准备工作，初始化
    Logn[1] = 0;
    Logn[2] = 1;
    for (int i = 3; i < MAXN; i++) {
        Logn[i] = Logn[i>>1] + 1;
    }
}

int main(){
    int n,m;
    n = read();
    m = read();
    for (int i = 1; i <= n; i++){
        f[i][0] = read();
    }
    pre();
    for(int j = 1;j < 21;j++){
        for (int i = 1; i + (1 << j) - 1 <= n; i++){
            f[i][j] = max(f[i][j-1],f[i+(1<<(j-1))][j-1]);
        }
    }
    for(int i = 1;i <= m; i++){
        int x, y;
        x = read();
        y = read();
        int s = Logn[y - x + 1];
        cout << max(f[x][s],f[y-(1<<s)+1][s]) << '\n';
    }
    return 0;
}
