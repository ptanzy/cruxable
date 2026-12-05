param([Parameter(Mandatory=$true)][string]$WorkUnit,[string]$Output,[ValidateSet('full','focused','planning')][string]$Mode='full',[string[]]$Include=@())
$ErrorActionPreference='Stop'
$cli=Join-Path $PSScriptRoot '../tools/context/cli.mjs'
$cliArgs=@('export','--work-unit',$WorkUnit,'--mode',$Mode)
if($Output){$cliArgs+=@('--output',$Output)}
foreach($p in $Include){$cliArgs+=@('--include',$p)}
& node $cli @cliArgs
exit $LASTEXITCODE
