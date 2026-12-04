# Export Code Signing Certificate to PFX
# This script exports the self-signed certificate to a .pfx file for electron-builder

Write-Host "🔐 Waypoint Code Signing Certificate Export" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Cyan

# Find the certificate
$cert = Get-ChildItem -Path Cert:\CurrentUser\My | Where-Object { $_.FriendlyName -eq "Waypoint Code Signing" }

if ($cert) {
    $thumbprint = $cert.Thumbprint
    Write-Host "Found certificate with thumbprint: $thumbprint" -ForegroundColor Yellow
    Write-Host "Exporting to C:\waypoint.pfx..." -ForegroundColor Cyan
    
    # Export the certificate
    $pfx = $cert.Export("Pkcs12")
    
    # Save to file
    [System.IO.File]::WriteAllBytes("C:\waypoint.pfx", $pfx)
    
    Write-Host "✅ Certificate exported successfully to C:\waypoint.pfx" -ForegroundColor Green
    Write-Host "Certificate details:" -ForegroundColor Green
    Write-Host "  - Thumbprint: $thumbprint" -ForegroundColor DarkGray
    Write-Host "  - Subject: $($cert.Subject)" -ForegroundColor DarkGray
    Write-Host "  - FriendlyName: $($cert.FriendlyName)" -ForegroundColor DarkGray
} else {
    Write-Host "❌ Certificate 'Waypoint Code Signing' not found in CurrentUser\My store" -ForegroundColor Red
    Write-Host "Available certificates:" -ForegroundColor Yellow
    Get-ChildItem -Path Cert:\CurrentUser\My | Select-Object Thumbprint, Subject, FriendlyName | Format-Table -AutoSize
}

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Set the signing password: set VITE_FORGE_CERT_PASSWORD=your-password" -ForegroundColor DarkGray
Write-Host "2. Run: npx electron-builder --win" -ForegroundColor DarkGray