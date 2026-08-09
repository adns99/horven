#!/usr/bin/env bash
#
# Runs the suite in CI without CI ever holding the account credentials.
#
# Logs in locally (approving the device if asked), hands the resulting session
# to GitHub as a masked secret, dispatches the workflow, waits for it, then
# deletes the secret again. The secret is live account access while it exists,
# so the delete matters: it runs even if the workflow fails.
#
# Usage: npm run ci:dispatch [dev|staging|production]

set -euo pipefail

ENVIRONMENT="${1:-staging}"
WORKFLOW="playwright.yml"
STATE_FILE="playwright/.auth/user.json"
META_FILE="playwright/.auth/session-meta.json"
STATE_SECRET="PLAYWRIGHT_AUTH_STATE"
META_SECRET="PLAYWRIGHT_AUTH_META"

COOKIES_ONLY="$(mktemp)"

cleanup() {
  echo "==> Removing the session secrets"
  gh secret delete "$STATE_SECRET" >/dev/null 2>&1 || true
  gh secret delete "$META_SECRET" >/dev/null 2>&1 || true
  rm -f "$COOKIES_ONLY"
}
trap cleanup EXIT

# Refreshes the session if it has expired, no-op if it is still good
echo "==> Making sure the local session is valid"
npm test

if [ ! -f "$STATE_FILE" ] || [ ! -f "$META_FILE" ]; then
  echo "No saved session at $STATE_FILE, cannot dispatch." >&2
  exit 1
fi

# Cookies are what authenticate; the localStorage the app caches alongside them
# is ~250KB, which is both over GitHub's 48KB secret limit and more of the
# account's data than needs to leave this machine.
echo "==> Uploading the session"
node -e '
  const fs = require("fs")
  const state = JSON.parse(fs.readFileSync(process.argv[1], "utf8"))
  fs.writeFileSync(process.argv[2], JSON.stringify({ cookies: state.cookies, origins: [] }))
' "$STATE_FILE" "$COOKIES_ONLY"

gh secret set "$STATE_SECRET" < "$COOKIES_ONLY"
gh secret set "$META_SECRET" < "$META_FILE"

echo "==> Dispatching for $ENVIRONMENT"
gh workflow run "$WORKFLOW" --ref "$(git branch --show-current)" -f environment="$ENVIRONMENT"

# The run needs a moment to exist before it can be watched
sleep 5
RUN_ID="$(gh run list --workflow "$WORKFLOW" --limit 1 --json databaseId --jq '.[0].databaseId')"
echo "==> Watching run $RUN_ID"
gh run watch "$RUN_ID" --exit-status
