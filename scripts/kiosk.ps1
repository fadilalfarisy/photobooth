# Membuka photobooth dalam mode kiosk (layar penuh, tanpa bilah alamat/tab, tidak bisa keluar dengan Esc).
# Pemakaian:  powershell -ExecutionPolicy Bypass -File scripts/kiosk.ps1 [-Url http://localhost:3000]
# Keluar dari kiosk: Alt+F4.
param(
  [string]$Url = "http://localhost:3000"
)

$candidates = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LocalAppData\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
)
$browser = $candidates | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $browser) {
  Write-Error "Chrome atau Edge tidak ditemukan."
  exit 1
}

# Pastikan server sudah jalan di alamat itu, supaya tidak berakhir di "This site can't be reached".
try {
  Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 10 | Out-Null
} catch {
  Write-Error "Tidak bisa membuka $Url. Jalankan 'npm run dev' (atau 'npm start') dulu, dan cek port yang tertulis di output-nya. Contoh: npm run kiosk -- -Url http://localhost:3123"
  exit 1
}

# Profil terpisah: tanpa ini, flag --kiosk diabaikan bila browser yang sama sudah terbuka.
$profileDir = Join-Path $env:LocalAppData "photobooth-kiosk"

# Tanda mode kiosk untuk aplikasi (KioskFullscreen): tanpa ?kiosk=1, halaman berjalan seperti browser biasa.
$separator = if ($Url.Contains("?")) { "&" } else { "?" }
$kioskUrl = "$Url${separator}kiosk=1"

$browserArgs = @(
  "--kiosk",
  "--user-data-dir=`"$profileDir`"",
  "--no-first-run",
  "--disable-session-crashed-bubble",
  "--disable-pinch",
  "--overscroll-history-navigation=0",
  "--autoplay-policy=no-user-gesture-required",
  $kioskUrl
)
if ($browser -like "*msedge.exe") {
  $browserArgs = @("--edge-kiosk-type=fullscreen") + $browserArgs
}

Start-Process -FilePath $browser -ArgumentList $browserArgs
