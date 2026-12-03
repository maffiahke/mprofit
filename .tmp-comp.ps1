Add-Type -AssemblyName System.Drawing
$src='C:\Users\Jay-Maffiahweb Tech\.deepai-code\userdata\deepai\dsh\attachments\v1\objects\f2\f26120148080c8b8ac9dd825bedbd093cd8d4ee7cc8cedb0a09860219a70b7dc'
$img=[System.Drawing.Bitmap]::FromFile($src)
$w=$img.Width;$h=$img.Height
# binary mask
$mask = New-Object 'bool[]' ($w*$h)
for($y=0;$y -lt $h;$y++){ for($x=0;$x -lt $w;$x++){
  $c=$img.GetPixel($x,$y)
  $lum=(0.299*$c.R+0.587*$c.G+0.114*$c.B)
  $mask[$y*$w+$x] = ($lum -lt 200)
}}
# connected components (8-neigh) BFS
$seen = New-Object 'bool[]' ($w*$h)
$comps=@()
for($y=0;$y -lt $h;$y++){ for($x=0;$x -lt $w;$x++){
  $i=$y*$w+$x
  if($mask[$i] -and -not $seen[$i]){
    $q=New-Object System.Collections.Generic.Queue[int]
    $q.Enqueue($i); $seen[$i]=$true
    $pts=New-Object System.Collections.Generic.List[int]
    while($q.Count -gt 0){
      $j=$q.Dequeue(); $pts.Add($j)
      $cx=$j % $w; $cy=[int]($j/$w)
      for($dy=-1;$dy -le 1;$dy++){ for($dx=-1;$dx -le 1;$dx++){
        $nx=$cx+$dx;$ny=$cy+$dy
        if($nx -ge 0 -and $nx -lt $w -and $ny -ge 0 -and $ny -lt $h){
          $k=$ny*$w+$nx
          if($mask[$k] -and -not $seen[$k]){ $seen[$k]=$true; $q.Enqueue($k) }
        }
      }}
    }
    $comps += ,$pts
  }
}}
"components: $($comps.Count)"
foreach($pts in $comps){
  $minx=$w;$miny=$h;$maxx=0;$maxy=0;$sx=0.0;$sy=0.0;$sxx=0.0;$syy=0.0;$sxy=0.0
  foreach($j in $pts){
    $x=$j % $w; $y=[int]($j/$w)
    if($x -lt $minx){$minx=$x}; if($x -gt $maxx){$maxx=$x}; if($y -lt $miny){$miny=$y}; if($y -gt $maxy){$maxy=$y}
    $sx+=$x;$sy+=$y;$sxx+=$x*$x;$syy+=$y*$y;$sxy+=$x*$y
  }
  $n=$pts.Count
  $mx=$sx/$n;$my=$sy/$n
  $cxx=$sxx/$n-$mx*$mx; $cyy=$syy/$n-$my*$my; $cxy=$sxy/$n-$mx*$my
  $theta=0.5*[math]::Atan2(2*$cxy,$cxx-$cyy)
  "n=$n bbox=$minx,$miny..$maxx,$maxy centroid=({0:N0},{1:N0}) angle={2:N0}deg" -f $mx,$my,($theta*180/[math]::PI)
}
$img.Dispose()
