# tools/fetch_cc0_assets.ps1
# Creates and verifies the CC0 3D asset folders under public/assets/models/
$AssetRoot = "public/assets/models"
$Folders = @(
    "$AssetRoot/characters",
    "$AssetRoot/vehicles",
    "$AssetRoot/roads_flyovers",
    "$AssetRoot/buildings",
    "$AssetRoot/trees_nature",
    "$AssetRoot/interior_props"
)

foreach ($dir in $Folders) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
}

Write-Host "CC0 Asset directories verified under $AssetRoot."
Write-Host "1. Rigged Humanoids (.glb) -> $AssetRoot/characters/"
Write-Host "2. Kenney Car Kit (.glb) -> $AssetRoot/vehicles/"
Write-Host "3. Kenney City Kit Roads (.glb) -> $AssetRoot/roads_flyovers/"
Write-Host "4. Kenney City Kit Commercial/Suburban/Industrial (.glb) -> $AssetRoot/buildings/"
Write-Host "5. Kenney Nature & Furniture Kits (.glb) -> $AssetRoot/trees_nature/ & interior_props/"
