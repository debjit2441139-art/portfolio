# Run this script ONCE to copy the generated portfolio images into the assets folder
# Right-click this file and select "Run with PowerShell"

$brainDir = "C:\Users\ADMIN\.gemini\antigravity\brain\33cbbac9-7b11-46bd-b15f-29a6383deeee"
$assetsDir = "$PSScriptRoot\assets"

# Create assets directory if missing
if (-not (Test-Path $assetsDir)) {
    New-Item -ItemType Directory -Path $assetsDir | Out-Null
    Write-Host "Created assets folder" -ForegroundColor Green
}

# Copy images with friendly names
$fileMappings = @{
    "avatar_artist_1782154426163.png"  = "avatar.png"
    "work_sample_1_1782154340244.png"  = "work_1.png"
    "work_sample_2_1782154358715.png"  = "work_2.png"
    "work_sample_3_1782154370692.png"  = "work_3.png"
    "work_sample_4_1782154388721.png"  = "work_4.png"
    "work_sample_5_1782154399717.png"  = "work_5.png"
    "work_sample_6_1782154417101.png"  = "work_6.png"
}

foreach ($src in $fileMappings.Keys) {
    $srcPath = Join-Path $brainDir $src
    $dstPath = Join-Path $assetsDir $fileMappings[$src]
    if (Test-Path $srcPath) {
        Copy-Item $srcPath $dstPath -Force
        Write-Host "Copied: $($fileMappings[$src])" -ForegroundColor Cyan
    } else {
        Write-Host "WARNING: Source not found - $src" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "Done! Now open index.html in your browser." -ForegroundColor Green
Write-Host ""
Write-Host "NOTE: After running this script, update the image paths in index.html" -ForegroundColor Yellow
Write-Host "      Change paths from '../../../brain/...' back to 'assets/...'" -ForegroundColor Yellow
Read-Host "Press Enter to close"
