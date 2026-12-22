param($In,$Out,$Part,$Parts)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime];$null=[Windows.Media.Transcoding.MediaTranscoder,Windows.Media,ContentType=WindowsRuntime];$null=[Windows.Media.MediaProperties.MediaEncodingProfile,Windows.Media,ContentType=WindowsRuntime]
$ms=[System.WindowsRuntimeSystemExtensions].GetMethods()
$aop=($ms|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
$aap=($ms|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1'})[0]
function Aw($o,$t){$k=$aop.MakeGenericMethod($t).Invoke($null,@($o));$k.Wait();$k.Result}
$prof=New-Object Windows.Media.MediaProperties.MediaEncodingProfile
$prof.Audio=[Windows.Media.MediaProperties.AudioEncodingProperties]::CreateMp3(22050,1,32000)
$c=New-Object Windows.Media.MediaProperties.ContainerEncodingProperties;$c.Subtype='MP3';$prof.Container=$c
$dir=Aw ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($Out)) ([Windows.Storage.StorageFolder])
$t=New-Object Windows.Media.Transcoding.MediaTranscoder;$i=0;$n=0
foreach($f in (Get-ChildItem $In -Filter *.wav|Sort-Object Name)){ $i++; if($i%$Parts -ne $Part){continue}
 $d=Join-Path $Out ($f.BaseName+'.mp3'); if((Test-Path $d) -and (Get-Item $d).Length -gt 500 -and (Get-Item $d).LastWriteTime -gt $f.LastWriteTime){continue}
 $s=Aw ([Windows.Storage.StorageFile]::GetFileFromPathAsync($f.FullName)) ([Windows.Storage.StorageFile])
 $o=Aw ($dir.CreateFileAsync($f.BaseName+'.mp3',[Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
 $p=Aw ($t.PrepareFileTranscodeAsync($s,$o,$prof)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
 if(-not $p.CanTranscode){"FAIL $($p.FailureReason)";break}
 $k=$aap.MakeGenericMethod([double]).Invoke($null,@($p.TranscodeAsync()));$k.Wait();$n++ }
"$n done"
