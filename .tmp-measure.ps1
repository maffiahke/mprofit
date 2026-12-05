Add-Type -AssemblyName System.Drawing
$p = 'C:\Users\Jay-Maffiahweb Tech\.deepai-code\userdata\attachments\48fb2e93-02fe-4e2c-93ad-07b27676509e-ca737b4e-925a-44f0-bb37-e25332ad4d75.png'
$img = [System.Drawing.Bitmap]::FromFile($p)
$W = $img.Width; $H = $img.Height
Write-Output ("W=" + $W + " H=" + $H)

function Bands($x0, $x1, $y0, $y1, $thr) {
  $res = @(); $inb = $false; $start = 0
  for ($y = $y0; $y -lt $y1; $y++) {
    $cnt = 0
    for ($x = $x0; $x -lt $x1; $x++) {
      $c = $img.GetPixel($x, $y)
      $l = 0.299 * $c.R + 0.587 * $c.G + 0.114 * $c.B
      if ($l -lt $thr) { $cnt++ }
    }
    if ($cnt -ge 1 -and -not $inb) { $inb = $true; $start = $y }
    elseif ($cnt -lt 1 -and $inb) { $inb = $false; $res += "$start-$($y-1)|h$($y-$start)" }
  }
  if ($inb) { $res += "$start-$($y1-1)" }
  $res -join ' '
}

# find where the dark left strip ends
$stripEnd = 0
for ($x = 0; $x -lt 60; $x++) {
  $dark = 0
  for ($y = 100; $y -lt 160; $y++) {
    $c = $img.GetPixel($x, $y)
    $l = 0.299 * $c.R + 0.587 * $c.G + 0.114 * $c.B
    if ($l -lt 80) { $dark++ }
  }
  if ($dark -lt 10) { $stripEnd = $x; break }
}
Write-Output ("dark strip ends at x=" + $stripEnd)

$x0 = $stripEnd + 2
Write-Output ("left col text bands (x$x0..340, thr130):")
Bands $x0 340 0 $H 130
Write-Output ("left col text bands (x$x0..340, thr170):")
Bands $x0 340 0 $H 170
Write-Output 'right col bands (x360..W-3, thr170):'
Bands 360 ($W - 3) 0 $H 170

# X extent of the first symbol line (y 28..46)
function XExtent($y0, $y1, $thr) {
  $minx = 99999; $maxx = -1
  for ($y = $y0; $y -le $y1; $y++) {
    for ($x = $x0; $x -lt $W; $x++) {
      $c = $img.GetPixel($x, $y)
      $l = 0.299 * $c.R + 0.587 * $c.G + 0.114 * $c.B
      if ($l -lt $thr) { if ($x -lt $minx) { $minx = $x }; if ($x -gt $maxx) { $maxx = $x } }
    }
  }
  "x=$minx..$maxx w=$($maxx-$minx+1)"
}
Write-Output ("row1 symbol line: " + (XExtent 28 46 150))
Write-Output ("row1 price line: " + (XExtent 50 75 190))

# color samples along row1 symbol line and price line
$colors = @{}
for ($y = 28; $y -le 46; $y++) {
  for ($x = $x0; $x -lt 340; $x++) {
    $c = $img.GetPixel($x, $y)
    $l = 0.299 * $c.R + 0.587 * $c.G + 0.114 * $c.B
    if ($l -lt 160) {
      $key = ""
      if ($c.B -gt $c.R + 40) { $key = "blue" }
      elseif ($c.R -gt $c.B + 40 -and $c.R -gt 120) { $key = "red" }
      elseif ($l -lt 90) { $key = "black" }
      else { $key = "gray" }
      if (-not $colors.ContainsKey($key)) { $colors[$key] = New-Object System.Collections.ArrayList }
      [void]$colors[$key].Add(($x, $y, ("{0},{1},{2}" -f $c.R, $c.G, $c.B)) -join " ")
    }
  }
}
foreach ($k in $colors.Keys) {
  $arr = $colors[$k]
  Write-Output ("color " + $k + " count=" + $arr.Count + " sample=" + $arr[0] + " | xrange=" + (($arr | ForEach-Object { ($_ -split ' ')[0] } | Measure-Object -Minimum -Maximum).Minimum) + ".." + (($arr | ForEach-Object { ($_ -split ' ')[0] } | Measure-Object -Minimum -Maximum).Maximum))
}
# price line colors
$colors2 = @{}
for ($y = 50; $y -le 75; $y++) {
  for ($x = $x0; $x -lt 340; $x++) {
    $c = $img.GetPixel($x, $y)
    $l = 0.299 * $c.R + 0.587 * $c.G + 0.114 * $c.B
    if ($l -lt 170) {
      $key = ""
      if ($c.B -gt $c.R + 40) { $key = "blue" }
      elseif ($c.R -gt $c.B + 40 -and $c.R -gt 120) { $key = "red" }
      elseif ($l -lt 90) { $key = "black" }
      else { $key = "gray" }
      if (-not $colors2.ContainsKey($key)) { $colors2[$key] = 0 }
      $colors2[$key]++
    }
  }
}
Write-Output ("price line colors: " + (($colors2.GetEnumerator() | ForEach-Object { "$($_.Key)=$($_.Value)" }) -join ' '))
# date color
$colors3 = @{}
for ($y = 28; $y -le 46; $y++) {
  for ($x = 360; $x -lt $W; $x++) {
    $c = $img.GetPixel($x, $y)
    $l = 0.299 * $c.R + 0.587 * $c.G + 0.114 * $c.B
    if ($l -lt 170) {
      $key = ""
      if ($l -lt 90) { $key = "black" } else { $key = "gray" }
      if (-not $colors3.ContainsKey($key)) { $colors3[$key] = 0 }
      $colors3[$key]++
    }
  }
}
Write-Output ("date line colors: " + (($colors3.GetEnumerator() | ForEach-Object { "$($_.Key)=$($_.Value)" }) -join ' '))
$img.Dispose()
