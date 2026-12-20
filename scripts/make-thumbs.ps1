# Turnuva gorselleri icin hafif WebP turevleri uretir (PowerShell 5.1 + ffmpeg).
# public/turnuvalar/<slug>/ altindaki her jpg/jpeg/png icin, ayni klasorde:
#   thumb/<ad>.webp  (en fazla 800 px genislik, q 78)
#   large/<ad>.webp  (en fazla 1920 px genislik, q 82)
# Her mp4 icin: thumb/<ad>.webp poster (videonun ~1. saniyesinden kare, en fazla 800 px).
# Orijinallere dokunmaz. Tekrar calistirmak guvenlidir (uzerine yazar).
$ErrorActionPreference = 'Stop'
$root = Join-Path (Split-Path -Parent $PSScriptRoot) 'public/turnuvalar'
$variants = @(
  @{ Dir = 'thumb'; Width = 800;  Quality = 78 },
  @{ Dir = 'large'; Width = 1920; Quality = 82 }
)
$files = Get-ChildItem -Path $root -Recurse -File -Include *.jpg, *.jpeg, *.png |
  Where-Object { $_.Directory.Name -notin @('thumb', 'large') }
foreach ($f in $files) {
  foreach ($v in $variants) {
    $outDir = Join-Path $f.DirectoryName $v.Dir
    New-Item -ItemType Directory -Force $outDir | Out-Null
    $out = Join-Path $outDir ($f.BaseName + '.webp')
    # min(...) kucuk gorseli buyutmez; -2 cift yukseklik ve oran korur.
    $vf = "scale='min($($v.Width),iw)':-2"
    & ffmpeg -y -v error -i $f.FullName -vf $vf -c:v libwebp -quality $v.Quality $out
    if ($LASTEXITCODE -ne 0) { throw "uretilemedi: $out" }
  }
  Write-Host "Tamam: $($f.FullName.Substring($root.Length + 1))"
}

# Video posterleri (galeri karosu kucuk resmi): ~1. saniyeden tek kare.
$videos = Get-ChildItem -Path $root -Recurse -File -Include *.mp4 |
  Where-Object { $_.Directory.Name -notin @('thumb', 'large') }
foreach ($f in $videos) {
  $outDir = Join-Path $f.DirectoryName 'thumb'
  New-Item -ItemType Directory -Force $outDir | Out-Null
  $out = Join-Path $outDir ($f.BaseName + '.webp')
  & ffmpeg -y -v error -ss 1 -i $f.FullName -frames:v 1 -vf "scale='min(800,iw)':-2" -c:v libwebp -quality 78 $out
  if ($LASTEXITCODE -ne 0) { throw "uretilemedi: $out" }
  Write-Host "Poster: $($f.FullName.Substring($root.Length + 1))"
}
