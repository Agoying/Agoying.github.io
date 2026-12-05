<#
.SYNOPSIS
    把 Agoying.github.io 绑到自己的域名上（站点仍然由 GitHub Pages 托管）。

.DESCRIPTION
    做三件事：
      1. 在仓库根目录写 CNAME（GitHub Pages 靠它认域名）；
      2. 打印你需要去域名商那边添加的 DNS 记录；
      3. 提交并推送（-DryRun 时只看不做）。

    真正的 HTTPS 证书由 GitHub 自动签发，域名解析生效后在
    Settings → Pages 里勾上 "Enforce HTTPS" 即可。

.EXAMPLE
    powershell -NoProfile -ExecutionPolicy Bypass -File tools/set-domain.ps1 -Domain agoying.dev -DryRun
    powershell -NoProfile -ExecutionPolicy Bypass -File tools/set-domain.ps1 -Domain agoying.dev
    powershell -NoProfile -ExecutionPolicy Bypass -File tools/set-domain.ps1 -Domain agoying.dev -Check
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$Domain,

    # 只打印计划，不写文件、不提交、不推送
    [switch]$DryRun,

    # 只做解析/HTTPS 检查，不改仓库
    [switch]$Check
)

$ErrorActionPreference = 'Stop'
$Repo = Split-Path -Parent $PSScriptRoot
$CnameFile = Join-Path $Repo 'CNAME'
$GithubHost = 'agoying.github.io'

$Domain = $Domain.Trim().ToLowerInvariant() -replace '^https?://', '' -replace '/.*$', '' -replace '\.$', ''

if ($Domain -notmatch '^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$') {
    throw "域名格式不对：$Domain"
}
if ($Domain -eq $GithubHost) {
    throw "这就是 GitHub 自带的地址，不用配。"
}

$labels = $Domain.Split('.')
$isApex = $labels.Count -eq 2 -or ($labels.Count -eq 3 -and $labels[-2] -in @('com', 'net', 'org', 'co', 'gov', 'edu') -and $labels[-1] -eq 'cn')

# ---------- 检查模式 ----------
if ($Check) {
    Write-Host "`n== 解析检查：$Domain" -ForegroundColor Cyan
    try {
        $dns = Resolve-DnsName -Name $Domain -Type A -ErrorAction Stop | Where-Object { $_.IPAddress }
        $ips = $dns.IPAddress | Sort-Object -Unique
        Write-Host ("  A 记录：" + ($ips -join ', '))
        $ok = $ips | Where-Object { $_ -like '185.199.1*' -or $_ -like '185.199.10*' -or $_ -like '185.199.11*' }
        if ($ok) { Write-Host '  ✅ 已经指向 GitHub Pages' -ForegroundColor Green }
        else { Write-Host '  ⚠️ 还没指向 GitHub（见下面的记录）' -ForegroundColor Yellow }
    } catch {
        Write-Host "  ✗ 查不到 A 记录：$($_.Exception.Message)" -ForegroundColor Yellow
    }

    Write-Host "`n== HTTPS 检查" -ForegroundColor Cyan
    foreach ($u in @("https://$Domain/", "http://$Domain/")) {
        try {
            $r = Invoke-WebRequest $u -MaximumRedirection 5 -TimeoutSec 20 -UseBasicParsing
            Write-Host ("  {0} -> {1} ({2} bytes, 最终地址 {3})" -f $u, $r.StatusCode, $r.RawContentLength, $r.BaseResponse.RequestMessage.RequestUri)
        } catch {
            Write-Host ("  {0} -> {1}" -f $u, $_.Exception.Message) -ForegroundColor Yellow
        }
    }
    Write-Host "`n证书没下来就等 5～30 分钟再跑一次；还没好就去 Settings → Pages 点一下 Save 触发重建。" -ForegroundColor DarkGray
    return
}

# ---------- 写入 + 推送 ----------
Write-Host "`n域名：$Domain（$(if ($isApex) { '根域名，用 A 记录' } else { '子域名，用 CNAME 记录' })）" -ForegroundColor Cyan

$old = if (Test-Path $CnameFile) { (Get-Content $CnameFile -Raw).Trim() } else { $null }
if ($old -eq $Domain) {
    Write-Host "CNAME 里已经是 $Domain，跳过写入。"
} elseif ($DryRun) {
    Write-Host "[dry-run] 会写 CNAME: $Domain" -ForegroundColor DarkGray
} else {
    # 用 WriteAllText：PS 5.1 的 -Encoding utf8 会带 BOM，CNAME 有 BOM 会被 GitHub 当成无效域名
    [System.IO.File]::WriteAllText($CnameFile, $Domain, (New-Object System.Text.UTF8Encoding($false)))
    Write-Host "已写 CNAME: $Domain"
}

Write-Host "`n== 去域名商（阿里云 / 腾讯云 / Cloudflare / Namecheap …）加这些记录" -ForegroundColor Cyan
Write-Host "   主机记录            类型     记录值"
if ($isApex) {
    foreach ($ip in '185.199.108.153', '185.199.109.153', '185.199.110.153', '185.199.111.153') {
        Write-Host ("   @ (或留空)          A        {0}" -f $ip)
    }
    foreach ($ip6 in '2606:50c0:8000::153', '2606:50c0:8001::153', '2606:50c0:8002::153', '2606:50c0:8003::153') {
        Write-Host ("   @ (或留空)          AAAA     {0}" -f $ip6)
    }
    Write-Host ("   www                  CNAME    {0}" -f $GithubHost)
} else {
    Write-Host ("   {0}   CNAME    {1}" -f ($Domain.Split('.')[0]), $GithubHost)
}

Write-Host @"

== 然后在 GitHub 上
   1. https://github.com/Agoying/Agoying.github.io/settings/pages
   2. Custom domain 填 $Domain → Save（等它显示 DNS check successful）
   3. 证书签发后勾上 Enforce HTTPS
   4. 之后 https://agoying.github.io 会自动 301 跳到 https://$Domain

== 小提示
   · 用 Cloudflare 的话，先切成 DNS only（灰云），证书稳了再决定要不要开代理；
   · 解析生效一般 1～10 分钟，最长 24 小时；
   · 生效了跑：powershell -NoProfile -ExecutionPolicy Bypass -File tools/set-domain.ps1 -Domain $Domain -Check
"@ -ForegroundColor DarkGray

if ($DryRun) {
    Write-Host "`n[ dry-run ] 没写文件、没提交、没推送。" -ForegroundColor Yellow
    return
}

Push-Location $Repo
try {
    git add CNAME
    if (git status --porcelain -- CNAME) {
        git -c user.name="Agoying" -c user.email="Agoying@users.noreply.github.com" commit -q -m "chore: 绑定自定义域名 $Domain"
        git push origin main --quiet
        Write-Host "`n✅ CNAME 已提交并推送，等 GitHub 重新发布。" -ForegroundColor Green
    } else {
        Write-Host "`n没有需要提交的改动。" -ForegroundColor DarkGray
    }
} finally {
    Pop-Location
}
