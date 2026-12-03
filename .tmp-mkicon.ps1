Add-Type -AssemblyName System.Drawing
$src='C:\Users\Jay-Maffiahweb Tech\.deepai-code\userdata\deepai\dsh\attachments\v1\objects\f7\f71b83d7a6de98bd72677fefd933b34869ef3765ef45ae0e8e8af4759e9ef108'
$img=[System.Drawing.Bitmap]::FromFile($src)
$x0=14; $y0=7; $w=44; $h=31
New-Item -ItemType Directory -Force -Path 'public\icons' | Out-Null
$out=New-Object System.Drawing.Bitmap($w,$h,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
for ($y=0; $y -lt $h; $y++) {
  for ($x=0; $x -lt $w; $x++) {
    $c=$img.GetPixel($x0+$x,$y0+$y)
    $lum=($c.R+$c.G+$c.B)/3
    $a=[int][math]::Round((255-$lum)*255/185)
    if ($a -lt 0) { $a=0 }; if ($a -gt 255) { $a=255 }
    $out.SetPixel($x,$y,[System.Drawing.Color]::FromArgb($a,63,68,72))
  }
}
$out.Save((Join-Path (Get-Location) 'public\icons\indicators.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$out.Dispose();$img.Dispose();'ok'
