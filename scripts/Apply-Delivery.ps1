param([Parameter(Mandatory=$true)][string]$Archive,[Parameter(Mandatory=$true)][string]$WorkUnit,[Parameter(Mandatory=$true)][int]$Revision,[Parameter(Mandatory=$true)][string[]]$Scope,[switch]$Apply,[switch]$AllowDelete)
$ErrorActionPreference='Stop'
$cli=Join-Path $PSScriptRoot '../tools/context/cli.mjs'
$cliArgs=@('apply','--archive',$Archive,'--work-unit',$WorkUnit,'--revision',"$Revision")
foreach($p in $Scope){$cliArgs+=@('--scope',$p)}
if($Apply){$cliArgs+='--apply'}
if($AllowDelete){$cliArgs+='--allow-delete'}
& node $cli @cliArgs
exit $LASTEXITCODE
