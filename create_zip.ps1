# Simple script to create a ZIP of the project folder (Windows PowerShell)
$out = "tic-tac-toe.zip"
$source = Get-Location
if(Test-Path $out){ Remove-Item $out }
Compress-Archive -Path "$($source)\*" -DestinationPath $out -Force
Write-Host "Created $out in $($source)"
