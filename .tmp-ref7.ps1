Add-Type -AssemblyName System.Drawing
$src='C:\Users\Jay-Maffiahweb Tech\.deepai-code\userdata\deepai\dsh\attachments\v1\objects\86\865fe4de95ad0abb0fb20512e89e51768be9afdd125de542728ff391475a2eef'
$img=[System.Drawing.Bitmap]::FromFile($src)
"size $($img.Width)x$($img.Height)"
$chars=' .:-=+*#%@'
for($y=0;$y -lt $img.Height;$y++){
  $row=''
  for($x=0;$x -lt $img.Width;$x++){
    $c=$img.GetPixel($x,$y)
    if($c.A -lt 128){$row+=' ';continue}
    $lum=(0.299*$c.R+0.587*$c.G+0.114*$c.B)
    $idx=[int][math]::Floor((255-$lum)/255*9)
    if($idx -lt 0){$idx=0};if($idx -gt 9){$idx=9}
    $row+=$chars[$idx]
  }
  Write-Output ("{0,2}|{1}" -f $y,$row)
}
$img.Dispose()
