param([Parameter(Mandatory=$true)][string]$Module,[string]$Output,[ValidateSet('planning','focused')][string]$Mode='planning',[string[]]$Include=@())
$ErrorActionPreference='Stop'
$cli=Join-Path $PSScriptRoot '../tools/context/cli.mjs'
$cliArgs=@('export','--module',$Module,'--mode',$Mode)
if($Output){$cliArgs+=@('--output',$Output)}
foreach($p in $Include){$cliArgs+=@('--include',$p)}
& node $cli @cliArgs
exit $LASTEXITCODE
