#!/usr/bin/env bash
# ──────────────────────────────────────────────────────────────────────────────
# Specuflux — iOS build & open script
# Usage:
#   ./scripts/open-ios.sh            → build dist/ and open Xcode
#   ./scripts/open-ios.sh --live     → live-reload mode (no build, opens Xcode)
#   ./scripts/open-ios.sh --device   → build + sync + open Xcode targeting device
# ──────────────────────────────────────────────────────────────────────────────

set -e
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$SCRIPT_DIR/.."

# ── Colors ─────────────────────────────────────────────────────────────────────
GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'

echo -e "${CYAN}┌──────────────────────────────────────────────┐${NC}"
echo -e "${CYAN}│  Specuflux  ·  iOS Build Script              │${NC}"
echo -e "${CYAN}└──────────────────────────────────────────────┘${NC}"

# ── Parse args ─────────────────────────────────────────────────────────────────
LIVE=false
for arg in "$@"; do
  [[ "$arg" == "--live" ]] && LIVE=true
done

cd "$ROOT"

if $LIVE; then
  echo -e "${YELLOW}⚡ Live-reload mode${NC}"
  echo ""
  echo -e "  1. Find your Mac's local IP:"
  echo -e "     ${CYAN}ipconfig getifaddr en0${NC}"
  echo ""
  echo -e "  2. Edit ${CYAN}capacitor.config.ts${NC} and uncomment:"
  echo -e "     ${CYAN}url: 'http://YOUR_LOCAL_IP:5174'${NC}"
  echo -e "     ${CYAN}cleartext: true${NC}"
  echo ""
  echo -e "  3. Start the Vite dev server (in a separate terminal):"
  echo -e "     ${CYAN}npm run dev${NC}"
  echo ""
  echo -e "  4. Then run ${CYAN}npx cap sync ios${NC} once, and open Xcode."
  echo ""
  echo -e "${GREEN}Opening Xcode now...${NC}"
  npx cap sync ios 2>&1 | grep -E "(✔|✘|warn|error)" || true
  open ios/App/App.xcworkspace
  exit 0
fi

# ── Production / staging build ─────────────────────────────────────────────────
echo -e "${GREEN}▶ Building web bundle...${NC}"
npm run build 2>&1

echo -e "${GREEN}▶ Syncing to iOS...${NC}"
npx cap sync ios 2>&1 | grep -E "(✔|✘|warn|error|Syncing)" || true

echo -e "${GREEN}▶ Opening Xcode...${NC}"
open ios/App/App.xcworkspace

echo ""
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✓ Done.${NC} Xcode is opening."
echo -e ""
echo -e "  In Xcode:"
echo -e "  ${YELLOW}1.${NC} Select your device or simulator from the scheme menu (top-left)"
echo -e "  ${YELLOW}2.${NC} Set your Development Team: Signing & Capabilities → Team"
echo -e "  ${YELLOW}3.${NC} Press ▶ Run (or Cmd+R)"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
