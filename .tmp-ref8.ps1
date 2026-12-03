Add-Type -AssemblyName System.Drawing
$src='C:\Users\Jay-Maffiahweb Tech\.deepai-code\userdata\deepai\dsh\attachments\v1\objects\47\470af0e0138f375fa05dc937b1f18698ea4714d54273cc3859483aa93f5f3639'
$img=[System.Drawing.Bitmap]::FromFile($src)
"size $($img.Width)x$($img.Height)"
# downsample to ~100 wide ascii
$w=$img.Width;$h=$img.Height
$sx=[int]($w/100); if($sx -lt 1){$sx=1}
$sy=[int]($h/80); if($sy -lt 1){$sy=1}
$chars=' .:-=+*#%@'
for($y=0;$y -lt $h;$y+=$sy){
  $row=''
  for($x=0;$x -lt $w;$x+=$sx){
    $c=$img.GetPixel($x,$y)
    if($c.A -lt 128){$row+=' ';continue}
    $lum=(0.299*$c.R+0.587*$c.G+0.114*$c.B)
    $idx=[int][math]::Floor((255-$lum)/255*9)
    if($idx -lt 0){$idx=0};if($idx -gt 9){$idx=9}
    $row+=$chars[$idx]
  }
  Write-Output ("{0,3}|{1}" -f $y,$row)
}
$img.Dispose()
