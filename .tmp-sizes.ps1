Add-Type -AssemblyName System.Drawing
$dir='C:\Users\Jay-Maffiahweb Tech\.deepai-code\userdata\deepai\dsh\attachments\v1\objects'
Get-ChildItem -Recurse -File $dir | Sort-Object LastWriteTime -Descending | Select-Object -First 8 | ForEach-Object {
  try { $img=[System.Drawing.Image]::FromFile($_.FullName); $s="$($img.Width)x$($img.Height)"; $img.Dispose() } catch { $s='?' }
  "{0}  {1,8}  {2}  {3}" -f $_.LastWriteTime.ToString('HH:mm:ss'), $_.Length, $s, $_.Name.Substring(0,12)
}
