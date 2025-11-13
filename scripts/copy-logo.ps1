<#
Script: copy-logo.ps1
Purpose: Copy a local logo file into the project's public images folder as admin-logo.png (or a custom name).
Usage examples (run from project root C:\Users\noysy\SMS):
  # From PowerShell (recommended):
  .\scripts\copy-logo.ps1 -SourcePath 'C:\Users\You\Downloads\my-logo.png'

  # Or specify a different name:
  .\scripts\copy-logo.ps1 -SourcePath 'C:\path\logo.svg' -DestName 'school-logo.svg'

Notes:
- The script will create the destination folder (public\images) if missing.
- It will overwrite existing files with the same name.
- Use double-quotes for paths that contain spaces.
#>

param(
    [Parameter(Mandatory=$true, HelpMessage = 'Full path to the source image file on your machine')]
    [string]$SourcePath,

    [Parameter(Mandatory=$false, HelpMessage = 'Destination filename to use inside public/images')]
    [string]$DestName = 'admin-logo.png'
)

try {
    # Resolve script root and destination directory
    $scriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
    $projectRoot = Resolve-Path (Join-Path $scriptRoot '..')
    $destDir = Join-Path $projectRoot 'public\images'

    # Ensure source exists
    if (-not (Test-Path -Path $SourcePath)) {
        Write-Error "Source file not found: $SourcePath"
        exit 2
    }

    # Create dest dir if missing
    if (-not (Test-Path -Path $destDir)) {
        New-Item -ItemType Directory -Path $destDir -Force | Out-Null
        Write-Host "Created directory: $destDir"
    }

    $destPath = Join-Path $destDir $DestName

    Copy-Item -Path $SourcePath -Destination $destPath -Force
    Write-Host "Copied logo to: $destPath"
    exit 0
} catch {
    Write-Error "Failed to copy logo: $($_.Exception.Message)"
    exit 1
}
