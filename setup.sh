#!/bin/bash
# TrustPilot Exporter — Script d'installation
# Télécharge SheetJS (nécessaire pour l'export XLSX)
# Vérifie l'intégrité du fichier via SHA-256

set -e

EXPECTED_SHA="c9506197caf809a075b6dee1da0d36fb19da7158ffe8a88e7b0c96c5d8623c99"

echo "== TrustPilot Exporter — Installation =="
echo ""

# Créer les dossiers
mkdir -p lib
mkdir -p icons

# Installer SheetJS via npm
echo "[1/3] Installation de SheetJS via npm..."
npm install xlsx@0.18.5 --silent 2>/dev/null
cp node_modules/xlsx/dist/xlsx.full.min.js lib/xlsx.min.js

if [ ! -f "lib/xlsx.min.js" ]; then
  echo "ERREUR : Échec de l'installation de SheetJS"
  exit 1
fi

# Vérifier l'intégrité SHA-256
echo "[2/3] Vérification d'intégrité SHA-256..."
ACTUAL_SHA=$(shasum -a 256 lib/xlsx.min.js 2>/dev/null || sha256sum lib/xlsx.min.js 2>/dev/null)
ACTUAL_SHA=$(echo "$ACTUAL_SHA" | awk '{print $1}')

if [ "$ACTUAL_SHA" = "$EXPECTED_SHA" ]; then
  echo "      SHA-256 OK : $ACTUAL_SHA"
else
  echo "ATTENTION : Le hash SHA-256 ne correspond pas !"
  echo "  Attendu : $EXPECTED_SHA"
  echo "  Obtenu  : $ACTUAL_SHA"
  echo ""
  echo "  Le fichier xlsx.min.js pourrait avoir été modifié."
  echo "  Si vous avez installé une version différente, mettez à jour EXPECTED_SHA dans ce script."
fi

# Générer des icônes placeholder
echo "[3/3] Vérification des icônes..."
if command -v node &> /dev/null; then
  node - <<'EOF'
const fs = require('fs');
// PNG 1x1 pixel vert (#00B67A) — placeholder
const png = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108020000009001' +
  '2e0000000c4944415408d76360f8cf0000000200015e221bcc0000000049454e44ae426082',
  'hex'
);
['icons/icon16.png', 'icons/icon48.png', 'icons/icon128.png'].forEach(f => {
  if (!fs.existsSync(f)) {
    fs.writeFileSync(f, png);
    console.log('      Icône créée : ' + f + ' (placeholder)');
  } else {
    console.log('      Icône existante : ' + f);
  }
});
EOF
fi

echo ""
echo "== Installation terminée =="
echo ""
echo "  Pour charger l'extension :"
echo "  ├─ Chrome/Edge/Arc/Opera : chrome://extensions > Mode dev > Charger non empaquetée"
echo "  └─ Firefox : about:debugging > This Firefox > Load Temporary Add-on"
echo ""
echo "  Remplacez les icônes placeholder par de vraies icônes PNG :"
echo "     icons/icon16.png  (16x16)"
echo "     icons/icon48.png  (48x48)"
echo "     icons/icon128.png (128x128)"
echo ""
