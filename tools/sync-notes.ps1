# 同步「算法」文件夹里的 Markdown 到站点，并重新构建笔记页。
#
# 用法（本机 Windows PowerShell 5.1 即可）：
#   .\tools\sync-notes.ps1            同步 + 构建 + 校验
#   .\tools\sync-notes.ps1 -DryRun    只看会改什么，不落盘
#   .\tools\sync-notes.ps1 -Push      同步完顺便 commit + push
#   .\tools\sync-notes.ps1 -Force     源文件没变也强制覆盖站内版本
#   .\tools\sync-notes.ps1 -NoBuild   只同步，不构建
#
# 源目录：E:\GitHub\My-codes\VS Code\算法
# 站点目录：本脚本所在目录的上一级
#
# 判断依据：tools\.sync-state.json 记录每个源文件上次同步时的内容指纹。
#   指纹没变 -> 不动站内文件（站内做过排版整理，不会被覆盖）；
#   指纹变了 -> 才把源文件同步过来（旧版本备份到 notes\.backup\）。

[CmdletBinding()]
param(
    [switch]$Push,
    [switch]$DryRun,
    [switch]$NoBuild,
    [switch]$Force
)

$ErrorActionPreference = 'Stop'
$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)

$Site = Split-Path -Parent $PSScriptRoot
$Src  = 'E:\GitHub\My-codes\VS Code\算法'
$StateFile = Join-Path $PSScriptRoot '.sync-state.json'

# 源文件 -> 站内目标文件（相对站点根）。
# Fixes：站点这边的订正，源文件里出现旧写法时按字面替换（文本先统一成 \n 换行）。
$Map = @(
    @{
        From = '1.数论.md'
        To   = 'notes\cpp\shulun.md'
        Fixes = @(
            @('除了$1$和自身没有其他因数的数',
              '大于 $1$ 且只有 $1$ 和自身两个正因数的整数'),
            @('\(\forall x \in\N且x\ge2，x为合数\)',
              '大于 $1$ 且不是质数的整数；$1$ 既不是质数也不是合数'),
            @('两个数是质数$\Rightarrow$他们互质（充分不必要）',
              '两个**不同的**质数一定互质；但反过来不成立（充分不必要）'),
            @("bool prime(int n){`n    for(int i=2;i<sqrt(n);i++){`n        if(n%i==0){`n            return false;`n        }`n    }",
              "bool prime(long long n){`n    if (n < 2) return false;`n    for (long long i = 2; i * i <= n; i++) {`n        if (n % i == 0) return false;`n    }"),
            @('\boldsymbol{a^{\varphi(p)} \equiv 1 \pmod p}',
              '\boldsymbol{a^{\varphi(n)} \equiv 1 \pmod n}'),
            @('\(对\forall a,b\in\N，\exists a或b\neq0，则\exists x,y\in\N，使ax+by=gcd(a,b)\)',
              '对任意整数 $a,b$（不同时为零），都存在整数 $x,y$，使 $ax+by=\gcd(a,b)$'),
            @('例题：[欧拉函数](算法/12.第十二节：数论（4）+kmp/欧拉函数.md)',
              '例题见 [欧拉函数 Ⅰ 的完整题解](/notes/algo/12-phi-kmp.html)。')
        )
    },
    @{
        From = '中国剩余定理.md'
        To   = 'notes\cpp\crt.md'
        Fixes = @()
    },
    @{
        From = '2.离散数学.md'
        To   = 'notes\math\discrete-math.md'
        Fixes = @(
            @('## 2.0前言', '## 2.0 前言')
        )
    },
    @{
        From = '3.排列组合.md'
        To   = 'notes\math\permutation-combination.md'
        Fixes = @(
            @('# 3.排列组合：', '# 3. 排列组合')
        )
    }
)

function Write-Head([string]$text) {
    Write-Host ''
    Write-Host "== $text" -ForegroundColor Cyan
}

function Get-LineCount([string]$text) {
    if ([string]::IsNullOrEmpty($text)) { return 0 }
    return ($text -split "`n").Count
}

function Get-Hash([string]$text) {
    $sha = [System.Security.Cryptography.SHA256]::Create()
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($text)
    return ([System.BitConverter]::ToString($sha.ComputeHash($bytes)) -replace '-', '').ToLower()
}

if (-not (Test-Path -LiteralPath $Src)) {
    Write-Host "找不到源目录：$Src" -ForegroundColor Red
    exit 1
}

$state = @{}
if (Test-Path -LiteralPath $StateFile) {
    $json = Get-Content -LiteralPath $StateFile -Raw -Encoding UTF8 | ConvertFrom-Json
    foreach ($p in $json.PSObject.Properties) { $state[$p.Name] = $p.Value }
}
$firstRun = ($state.Count -eq 0)

Write-Host "站点：$Site"
Write-Host "源目录：$Src"
if ($DryRun) { Write-Host '模式：预演（不写文件）' -ForegroundColor Yellow }
if ($firstRun) { Write-Host '第一次运行：只记录基线，不覆盖站内已有版本。' -ForegroundColor Yellow }

$changed = New-Object System.Collections.ArrayList
$same    = New-Object System.Collections.ArrayList
$skipped = New-Object System.Collections.ArrayList

Write-Head '同步笔记'

foreach ($item in $Map) {
    $from = Join-Path $Src $item.From
    $to   = Join-Path $Site $item.To

    if (-not (Test-Path -LiteralPath $from)) {
        [void]$skipped.Add("$($item.From)（源文件不存在）")
        Write-Host ("  跳过    " + $item.From + "  （源文件不存在）") -ForegroundColor DarkYellow
        continue
    }

    $raw = [System.IO.File]::ReadAllText($from, [System.Text.Encoding]::UTF8)
    if ([string]::IsNullOrWhiteSpace($raw)) {
        [void]$skipped.Add("$($item.From)（文件是空的）")
        Write-Host ("  跳过    " + $item.From + "  （文件是空的）") -ForegroundColor DarkYellow
        continue
    }

    $text = ($raw -replace "`r`n", "`n")
    $hash = Get-Hash $text
    $lastHash = $state[$item.From]

    if (-not $Force -and $lastHash -eq $hash) {
        [void]$same.Add($item.To)
        Write-Host ("  无改动  " + $item.From + "  （上次同步后没再编辑）") -ForegroundColor DarkGray
        continue
    }

    $fixed = 0
    foreach ($pair in $item.Fixes) {
        if ($text.Contains($pair[0])) {
            $text = $text.Replace($pair[0], $pair[1])
            $fixed++
        }
    }

    $old = ''
    if (Test-Path -LiteralPath $to) {
        $old = ([System.IO.File]::ReadAllText($to, [System.Text.Encoding]::UTF8)) -replace "`r`n", "`n"
    }

    if ($old -eq $text) {
        [void]$same.Add($item.To)
        Write-Host ("  无改动  " + $item.To + "  （内容已经一致）") -ForegroundColor DarkGray
        $state[$item.From] = $hash
        continue
    }

    $delta = (Get-LineCount $text) - (Get-LineCount $old)
    $sign = if ($delta -ge 0) { "+$delta" } else { "$delta" }
    $tail = if ($fixed -gt 0) { "，套用 $fixed 处订正" } else { '' }

    if ($DryRun) {
        [void]$changed.Add($item.To)
        Write-Host ("  会更新  " + $item.To + "  ($sign 行$tail)") -ForegroundColor Green
        continue
    }

    if ($null -eq $lastHash -and -not $Force) {
        $state[$item.From] = $hash
        Write-Host ("  记基线  " + $item.From + "  （站内版本保留，未覆盖）") -ForegroundColor Yellow
        continue
    }

    $dir = Split-Path -Parent $to
    if (-not (Test-Path -LiteralPath $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    if (Test-Path -LiteralPath $to) {
        $backupDir = Join-Path $Site 'notes\.backup'
        if (-not (Test-Path -LiteralPath $backupDir)) {
            New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
        }
        $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
        Copy-Item -LiteralPath $to -Destination (Join-Path $backupDir ((Split-Path -Leaf $to) + ".$stamp.bak")) -Force
    }
    [System.IO.File]::WriteAllText($to, $text, $Utf8NoBom)
    $state[$item.From] = $hash
    [void]$changed.Add($item.To)
    Write-Host ("  更新    " + $item.To + "  ($sign 行$tail)") -ForegroundColor Green
}

$mapNames = $Map | ForEach-Object { $_.From }
$extra = Get-ChildItem -LiteralPath $Src -Filter *.md -File |
    Where-Object { $mapNames -notcontains $_.Name -and $_.Length -gt 0 }
if ($extra) {
    Write-Head '源目录里没有对应页面的 Markdown'
    foreach ($f in $extra) {
        Write-Host ("  未映射  " + $f.Name + "  (" + $f.Length + " B)") -ForegroundColor DarkYellow
    }
    Write-Host '  要发布它们，先进本脚本的 $Map 加一条映射。' -ForegroundColor DarkGray
}

Write-Head '小结'
Write-Host ("  更新 " + $changed.Count + " 个 · 无改动 " + $same.Count + " 个 · 跳过 " + $skipped.Count + " 个")

if ($DryRun) {
    Write-Host ''
    Write-Host '预演结束，没有写任何文件。' -ForegroundColor Yellow
    exit 0
}

[System.IO.File]::WriteAllText($StateFile, ($state | ConvertTo-Json -Depth 3), $Utf8NoBom)

if ($changed.Count -eq 0) {
    Write-Host ''
    if ($firstRun) {
        Write-Host '基线已记录。以后改了源文件再点一次就会同步。' -ForegroundColor Green
    }
    else {
        Write-Host '内容没变，跳过构建。' -ForegroundColor Yellow
    }
    exit 0
}

if (-not $NoBuild) {
    Write-Head '重新构建笔记页'
    Push-Location $Site
    try {
        $build = & node tools\build-notes.mjs 2>&1
        $build | Where-Object { $_ -match '✓|错|Error|error' } | ForEach-Object { Write-Host "  $_" }
        if ($LASTEXITCODE -ne 0) {
            Write-Host '构建失败，原始输出如下：' -ForegroundColor Red
            $build | ForEach-Object { Write-Host "  $_" }
            exit 1
        }

        Write-Head '校验页面'
        & python tools\validate.py
        if ($LASTEXITCODE -ne 0) {
            Write-Host '校验没通过，先别提交。' -ForegroundColor Red
            exit 1
        }
    }
    finally {
        Pop-Location
    }
}

if ($Push) {
    Write-Head '提交并推送'
    Push-Location $Site
    try {
        & git add -A
        & git commit -m ('content: 同步算法文件夹（' + (Get-Date -Format 'yyyy-MM-dd HH:mm') + '）') | Out-Null
        if ($LASTEXITCODE -ne 0) {
            Write-Host '没有需要提交的改动。' -ForegroundColor Yellow
        }
        else {
            & git push origin main 2>&1 | ForEach-Object { Write-Host "  $_" }
            if ($LASTEXITCODE -ne 0) {
                Write-Host '推送失败，检查网络后重试：git push origin main' -ForegroundColor Red
                exit 1
            }
            Write-Host '已推送，GitHub Pages 大约 1 分钟内生效。' -ForegroundColor Green
        }
    }
    finally {
        Pop-Location
    }
}

Write-Host ''
Write-Host '完成。' -ForegroundColor Green
