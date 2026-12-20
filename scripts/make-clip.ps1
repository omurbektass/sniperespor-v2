param(
  [Parameter(Mandatory = $true)][string]$Source,
  [Parameter(Mandatory = $true)][string]$Slug,
  [Parameter(Mandatory = $true)][string]$Start,
  [int]$Duration = 6,
  [int]$Width = 1280,
  [int]$Crf = 28,
  [int]$VpxCrf = 38,
  [string]$Crop = '',
  [switch]$ImageOnly
)
$ErrorActionPreference = 'Stop'
$out = Join-Path (Split-Path -Parent $PSScriptRoot) 'public/oyunlar'
New-Item -ItemType Directory -Force $out | Out-Null
$vf = "scale=${Width}:-2"
if ($Crop) { $vf = "crop=$Crop,$vf" }   # siyah bantlari kirpmak icin: w:h:x:y

# Poster / kart gorseli: Start+1 sn'den tek kare
$startSec = [double]::Parse($Start, [Globalization.CultureInfo]::InvariantCulture)
$frameAt = ($startSec + 1).ToString([Globalization.CultureInfo]::InvariantCulture)
& ffmpeg -y -v error -ss $frameAt -i $Source -frames:v 1 -vf $vf -c:v libwebp -quality 80 "$out/$Slug.webp"
if ($LASTEXITCODE -ne 0) { throw "webp uretilemedi" }

if (-not $ImageOnly) {
  & ffmpeg -y -v error -ss $Start -t $Duration -i $Source -an -vf $vf -c:v libx264 -crf $Crf -preset slow -pix_fmt yuv420p -movflags +faststart "$out/$Slug.mp4"
  if ($LASTEXITCODE -ne 0) { throw "mp4 uretilemedi" }
  & ffmpeg -y -v error -ss $Start -t $Duration -i $Source -an -vf $vf -c:v libvpx-vp9 -crf $VpxCrf -b:v 0 -row-mt 1 "$out/$Slug.webm"
  if ($LASTEXITCODE -ne 0) { throw "webm uretilemedi" }
}
Write-Host "Tamam: $Slug"
