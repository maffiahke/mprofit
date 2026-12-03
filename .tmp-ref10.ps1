Add-Type -AssemblyName System.Drawing
$src='C:\Users\Jay-Maffiahweb Tech\.deepai-code\userdata\deepai\dsh\attachments\v1\objects\f2\f26120148080c8b8ac9dd825bedbd093cd8d4ee7cc8cedb0a09860219a70b7dc'
$img=[System.Drawing.Bitmap]::FromFile($src)
$w=$img.Width;$h=$img.Height
"size ${w}x${h}"
# bounding box of dark pixels
$minx=$w;$miny=$h;$maxx=0;$maxy=0
for($y=0;$y -lt $h;$y++){ for($x=0;$x -lt $w;$x++){
  $c=$img.GetPixel($x,$y)
  $lum=(0.299*$c.R+0.587*$c.G+0.114*$c.B)
  if($lum -lt 200){ if($x -lt $minx){$minx=$x}; if($x -gt $maxx){$maxx=$x}; if($y -lt $miny){$miny=$y}; if($y -gt $maxy){$maxy=$y} }
}}
"bbox $minx,$miny .. $maxx,$maxy"
# ascii map of bbox region, 1 char = 3px
$step=3
$hdr='   '
for($x=$minx;$x -le $maxx;$x+=$step){ $hdr += [string]([int](($x-$minx)/$step)%10) }
Write-Output $hdr
for($y=$miny;$y -le $maxy;$y+=$step){
  $row=('{0,3}|' -f ($y-$miny))
  for($x=$minx;$x -le $maxx;$x+=$step){
    $hit=$false
    for($dy=0;$dy -lt $step -and ($y+$dy) -le $maxy;$dy++){
      for($dx=0;$dx -lt $step -and ($x+$dx) -le $maxx;$dx++){
        $c=$img.GetPixel($x+$dx,$y+$dy)
        $lum=(0.299*$c.R+0.587*$c.G+0.114*$c.B)
        if($lum -lt 140){$hit=$true}
      }
    }
    $row += if($hit){'#'}else{'.'}
  }
  Write-Output $row
}
$img.Dispose()
