Add-Type -AssemblyName System.Drawing
$src='C:\Users\Jay-Maffiahweb Tech\.deepai-code\userdata\deepai\dsh\attachments\v1\objects\f2\f26120148080c8b8ac9dd825bedbd093cd8d4ee7cc8cedb0a09860219a70b7dc'
$img=[System.Drawing.Bitmap]::FromFile($src)
$w=$img.Width;$h=$img.Height
function Lum($x,$y){ $c=$script:img.GetPixel($x,$y); return (0.299*$c.R+0.587*$c.G+0.114*$c.B) }
# left component bbox 168,120..275,251 ; right 252,85..371,228
foreach($box in @(@(168,120,275,251),@(252,85,371,228))){
  "=== component $($box -join ',')"
  $x0=$box[0];$y0=$box[1];$x1=$box[2];$y1=$box[3]
  for($y=$y0;$y -le $y1;$y+=2){
    $row=''
    for($x=$x0;$x -le $x1;$x+=2){ $row += if((Lum $x $y) -lt 200){'#'}else{'.'} }
    Write-Output ("{0,3}|{1}" -f ($y-$y0),$row)
  }
}
$img.Dispose()
