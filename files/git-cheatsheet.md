# Git 常用命令速查

> 只记最常用的。忘了就 `git help <command>`。

## 开始

```bash
git init -b main                  # 新仓库，默认分支叫 main
git clone <url>                   # 克隆
git remote -v                     # 看远端地址
```

## 日常三件套

```bash
git status                        # 改了什么
git add -A                        # 全部加入暂存区
git commit -m "说明这次改了什么"   # 提交
```

## 同步

```bash
git pull --rebase                 # 拉取并把自己的提交接到最新提交之后
git push                          # 推送
git push -u origin main           # 第一次推送，顺便绑定上游
```

## 撤销

| 想撤销的东西 | 命令 |
| --- | --- |
| 工作区某个文件的修改 | `git restore <file>` |
| 暂存区（已经 add 了） | `git restore --staged <file>` |
| 最近一次提交（保留改动） | `git reset --soft HEAD~1` |
| 最近一次提交（连改动一起丢） | `git reset --hard HEAD~1` |

## 看历史

```bash
git log --oneline --graph --all   # 一行一条，带分支图
git diff                          # 工作区 vs 暂存区
git diff --staged                 # 暂存区 vs 上次提交
git show <commit>                 # 看某次提交改了什么
```

## 分支

```bash
git switch -c feature/x           # 新建并切过去
git switch main                   # 切回来
git merge feature/x               # 合并
git branch -d feature/x           # 删掉已合并的分支
```

## 踩坑备忘

- 提交信息写清楚「为什么」，不只是「改了什么」。
- 推不上去先看 `git pull --rebase`，别急着 `--force`。
- `git stash` 可以临时把没提交的改动收起来，`git stash pop` 拿回来。
