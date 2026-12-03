Add-Type -AssemblyName System.Drawing
$src='C:\Users\Jay-Maffiahweb Tech\.deepai-code\userdata\deepai\dsh\attachments\v1\objects\f2\f26120148080c8b8ac9dd825bedbd093cd8d4ee7cc8cedb0a09860219a70b7dc'
$img=[System.Drawing.Bitmap]::FromFile($src)
$rect=New-Object System.Drawing.Rectangle(160,78,220,180)
$crop=$img.Clone($rect,$img.PixelFormat)
$big=New-Object System.Drawing.Bitmap(($crop.Width*3),($crop.Height*3))
$g=[System.Drawing.Graphics]::FromImage($big)
$g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g.DrawImage($crop,0,0,$big.Width,$big.Height)
$g.Dispose()
$big.Save((Join-Path (Get-Location) '.tmp-ref-zoom.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$big.Dispose();$crop.Dispose();$img.Dispose()
'ok'
