#include<bits/stdc++.h>
using namespace std;
#define endl '\n'
#define int long long
#define IOS ios::sync_with_stdio(false),cin.tie(0),cout.tie(0)
const int MAXN = 2050;
int n,m;
int t1[MAXN][MAXN],t2[MAXN][MAXN],t3[MAXN][MAXN],t4[MAXN][MAXN];
inline int lowbit(int x){
    return x & (-x);
}
void add(int X,int Y,int val){
    for(int i = X;i <= n;i+=lowbit(i)){
        for(int j = Y;j <= m;j+=lowbit(j)){
            t1[i][j] += val;
            t2[i][j] += val * X;
            t3[i][j] += val * Y;
            t4[i][j] += val * X * Y;
        }
    }
}
int query(int X,int Y){
    int res = 0;
    for(int i = X;i;i -= lowbit(i)){
        for(int j = Y;j;j-=lowbit(j)){
            res += (X+1) * (Y+1) * t1[i][j]
                - (Y+1) * t2[i][j]
                - (X+1) * t3[i][j]
                + t4[i][j];
        }
    }
    return res;
}
void update(int a,int b,int c,int d,int x){
    add(a,b,x);
    add(a,d+1,-x);
    add(c+1,b,-x);
    add(c+1,d+1,x);
}
int ask(int a,int b,int c,int d){
    return query(c,d) - query(a-1,d) - query(c,b-1) + query(a-1,b-1);
}
void solve(){
    cin >> n >> m;
    char op;
    while(cin >> op){
        if(op == '1'){
            int a,b,c,d,x;
            cin >> a >> b >> c >> d >> x;
            update(a,b,c,d,x);
        }
        else if(op == '2'){
            int a,b,c,d;
            cin >> a >> b >> c >> d;
            cout << ask(a,b,c,d) << endl;
        }
    }
}
signed main(){
    IOS;

    solve();
    return 0;
}
