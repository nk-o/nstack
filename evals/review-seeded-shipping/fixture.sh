#!/usr/bin/env bash
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SEEDS="$here/edits.json" bash "$here/../review-clean-shipping/fixture.sh"
