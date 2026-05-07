# Publish Design Canvas Plugin

## Description

Guides developers through publishing (or re-publishing) a Design Canvas plugin to npm. Handles first-time setup, version bumps, pre-release channels, and optional GitHub Actions CI.

## When to Use

- User asks to publish a plugin to npm
- User says "release a new version", "bump version", "publish my plugin"
- User wants to set up CI/CD for automated releases
- User asks about npm registry configuration or `.npmrc`
- User wants to publish a pre-release / beta / canary

## Workflow

### Phase 1: Pre-flight Checks

1. **Verify the plugin passes verification** — run the verify script first:
   ```bash
   npm run verify
   ```
   If it fails, stop and fix issues before proceeding.

2. **Check npm authentication:**
   ```bash
   npm whoami
   ```
   If not logged in, prompt:
   > Run `npm login` to authenticate with the npm registry.

3. **Check package name availability** (first publish only):
   ```bash
   npm view design-canvas-plugin-<id> version 2>/dev/null || echo "AVAILABLE"
   ```

4. **Validate `package.json` publish fields:**
   - `"files": ["dist"]` — only publish the build output
   - `"main": "dist/index.js"` — correct entry point
   - `"types": "dist/index.d.ts"` — TypeScript consumers get types
   - `"repository"` — points to the correct repo
   - `"license"` — present and valid

### Phase 2: First-Time Setup (skip if already configured)

1. **Add `prepublishOnly` script** to package.json:
   ```json
   "prepublishOnly": "npm run build && npm run verify"
   ```
   This ensures every publish is preceded by a clean build + verification.

2. **Add `.npmrc`** if publishing to a scoped/private registry:
   ```ini
   //registry.npmjs.org/:_authToken=${NPM_TOKEN}
   ```
   > ⚠️ Never commit tokens. Use environment variables or `npm login`.

3. **Add `publishConfig`** if using a scope or custom registry:
   ```json
   "publishConfig": {
     "access": "public"
   }
   ```

4. **Ensure `.gitignore` includes:**
   ```
   dist/
   node_modules/
   .npmrc
   ```

5. **Ensure `dist/` is NOT in `.npmignore`** (it must be published).

### Phase 3: Version Bump

Ask the developer what kind of release this is:

| Change Type | Command | Example |
|-------------|---------|---------|
| Bug fix / patch | `npm version patch` | 0.1.0 → 0.1.1 |
| New feature (backward-compatible) | `npm version minor` | 0.1.0 → 0.2.0 |
| Breaking change | `npm version major` | 0.1.0 → 1.0.0 |
| Pre-release (beta) | `npm version prerelease --preid=beta` | 0.2.0 → 0.2.1-beta.0 |
| Specific version | `npm version <semver>` | — |

Run the chosen command:
```bash
npm version <patch|minor|major|prerelease --preid=beta>
```

This automatically:
- Updates `version` in package.json
- Creates a git commit with message `v<new-version>`
- Creates a git tag `v<new-version>`

### Phase 4: Build & Publish

```bash
npm publish
```

For pre-releases, use a dist-tag so `latest` isn't affected:
```bash
npm publish --tag beta
```

After publishing, verify it's live:
```bash
npm view design-canvas-plugin-<id> version
```

Prompt:
> ✅ **Published!** `design-canvas-plugin-<id>@<version>` is now live on npm.
> 
> Don't forget to push the version commit and tag:
> ```bash
> git push && git push --tags
> ```

### Phase 5: GitHub Actions CI (Optional)

If the developer wants automated releases on git tags, scaffold `.github/workflows/publish.yml`:

```yaml
name: Publish to npm

on:
  push:
    tags:
      - 'v*'

jobs:
  publish:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          registry-url: https://registry.npmjs.org
      - run: npm ci
      - run: npm run build
      - run: npm run verify
      - run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

Prompt:
> 🔑 Add your npm token as a repository secret named `NPM_TOKEN`:
> Settings → Secrets and variables → Actions → New repository secret

## Important Rules

- **NEVER** publish without running `verify` first — broken plugins damage ecosystem trust
- **NEVER** commit `.npmrc` files containing tokens
- **ALWAYS** use `npm version` for bumps (not manual edits) — it creates the git tag automatically
- **ALWAYS** use `--tag beta` (or `next`, `canary`) for pre-releases so `npm install design-canvas-plugin-<id>` still gets the stable version
- **ALWAYS** push git tags after publishing (`git push --tags`)
- **NEVER** publish `node_modules/`, `dev/`, or source maps — the `"files": ["dist"]` field in package.json handles this
- If the plugin uses `@design-canvas/ui` as a dependency (not peer), ensure it's listed in `dependencies` so consumers get it transitively
- `@design-canvas/toolbox` must remain a `peerDependency` — never bundle it

## Quick Reference: Common Tasks

| Task | Command |
|------|---------|
| Check current published version | `npm view design-canvas-plugin-<id> version` |
| List all published versions | `npm view design-canvas-plugin-<id> versions --json` |
| Unpublish a broken version (within 72h) | `npm unpublish design-canvas-plugin-<id>@<ver>` |
| Deprecate an old version | `npm deprecate design-canvas-plugin-<id>@"<range>" "message"` |
| Transfer ownership | `npm owner add <user> design-canvas-plugin-<id>` |
