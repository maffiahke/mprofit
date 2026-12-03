Add-Type -AssemblyName System.Drawing
# crop reference to its ink bbox for a clean side-by-side
$img=[System.Drawing.Bitmap]::FromFile((Resolve-Path '.tmp-ref.png'))
$rect=New-Object System.Drawing.Rectangle(166,80,208,174)
$crop=$img.Clone($rect,$img.PixelFormat)
$crop.Save((Join-Path (Get-Location) '.tmp-ref-crop.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$crop.Dispose();$img.Dispose();'ok'
