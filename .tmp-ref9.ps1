Add-Type -AssemblyName System.Drawing
foreach($id in @('47\470af0e0138f375fa05dc937b1f18698ea4714d54273cc3859483aa93f5f3639','f2\f26120148080c8b8ac9dd825bedbd093cd8d4ee7cc8cedb0a09860219a70b7dc')){
  $src="C:\Users\Jay-Maffiahweb Tech\.deepai-code\userdata\deepai\dsh\attachments\v1\objects\$id"
  $img=[System.Drawing.Bitmap]::FromFile($src)
  "=== $($img.Width)x$($img.Height) pixfmt $($img.PixelFormat)"
  $hist=@{}
  for($y=0;$y -lt $img.Height;$y+=4){ for($x=0;$x -lt $img.Width;$x+=4){
    $c=$img.GetPixel($x,$y)
    $k="A$($c.A) R$([int]($c.R/32*32)) G$([int]($c.G/32*32)) B$([int]($c.B/32*32))"
    $hist[$k]=1+($hist[$k]|ForEach-Object{$_})
  }}
  $hist.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 6 | ForEach-Object { "  $($_.Key) x$($_.Value)" }
  $img.Dispose()
}
