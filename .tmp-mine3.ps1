Add-Type -AssemblyName System.Drawing
$src='C:\Users\Jay-Maffiahweb Tech\.deepai-code\userdata\browser-artifacts\browser-screenshot-localhost-mx7aqwz4-5ac55a25.png'
$img=[System.Drawing.Bitmap]::FromFile($src)
$rect=New-Object System.Drawing.Rectangle(140,14,40,34)
$crop=$img.Clone($rect,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$sc=12
$big=New-Object System.Drawing.Bitmap(($crop.Width*$sc),($crop.Height*$sc))
$g=[System.Drawing.Graphics]::FromImage($big)
$g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g.PixelOffsetMode=[System.Drawing.Drawing2D.PixelOffsetMode]::Half
$g.DrawImage($crop,0,0,($crop.Width*$sc),($crop.Height*$sc))
$big.Save((Join-Path (Get-Location) '.tmp-ind-mask.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose();$big.Dispose();$crop.Dispose();$img.Dispose();'ok'
