Add-Type -AssemblyName System.Drawing
$src='C:\Users\Jay-Maffiahweb Tech\.deepai-code\userdata\deepai\dsh\attachments\v1\objects\f2\f26120148080c8b8ac9dd825bedbd093cd8d4ee7cc8cedb0a09860219a70b7dc'
$img=[System.Drawing.Bitmap]::FromFile($src)
function Dark($x,$y){ $c=$script:img.GetPixel($x,$y); return ((0.299*$c.R+0.587*$c.G+0.114*$c.B) -lt 200) }
for($y=84;$y -le 252;$y+=4){
  $runs=@(); $in=$false
  for($x=160;$x -le 380;$x++){
    $d=Dark $x $y
    if($d -and -not $in){$s=$x;$in=$true}
    if((-not $d) -and $in){$runs+="$s-$($x-1)";$in=$false}
  }
  if($in){$runs+="$s-380"}
  Write-Output ("y={0,3}: {1}" -f $y,($runs -join ' '))
}
$img.Dispose()
