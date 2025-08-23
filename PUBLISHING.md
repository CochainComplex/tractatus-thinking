# 📦 Publishing to NPM

This guide is for maintainers who want to publish Wittgenstein Thinking to the npm registry.

## Prerequisites

1. **NPM account**: Create one at [npmjs.com](https://www.npmjs.com/)
2. **Authentication**: Run `npm login` and enter your credentials
3. **Permissions**: Ensure you have publish rights to the `tractatus_thinking` package

## Publishing Process

### 1. Prepare for Release

```bash
# Ensure you're on the main branch
git checkout main
git pull origin main

# Run all quality checks
npm run lint
npm run typecheck
npm test

# Build the distribution
npm run build
```

### 2. Update Version

```bash
# For patch release (bug fixes): 4.0.0 → 4.0.1
npm version patch

# For minor release (new features): 4.0.0 → 4.1.0
npm version minor

# For major release (breaking changes): 4.0.0 → 5.0.0
npm version major
```

This automatically:
- Updates version in package.json
- Creates a git commit
- Tags the commit with the version

### 3. Publish to NPM

```bash
# Publish to npm registry
npm publish

# For first-time publish or if the package name is taken:
npm publish --access public
```

### 4. Push to GitHub

```bash
# Push the version commit and tag
git push origin main
git push origin --tags
```

## Post-Publish Checklist

- [ ] Verify package on npmjs.com: https://www.npmjs.com/package/tractatus_thinking
- [ ] Test installation: `npm install -g tractatus_thinking`
- [ ] Update documentation if needed
- [ ] Create GitHub release with changelog
- [ ] Announce in relevant channels

## Testing NPM Package Locally

Before publishing, test the package locally:

```bash
# Create a tarball
npm pack

# Test global installation
npm install -g ./tractatus_thinking-4.0.0.tgz

# Test in Claude Desktop config
{
  "mcpServers": {
    "tractatus_thinking": {
      "command": "tractatus_thinking"
    }
  }
}

# Uninstall test version
npm uninstall -g tractatus_thinking
```

## Package Configuration

Ensure `package.json` has these fields:

```json
{
  "name": "tractatus_thinking",
  "version": "4.0.0",
  "description": "Logical concept analysis through structured decomposition",
  "main": "dist/index.js",
  "bin": {
    "tractatus_thinking": "dist/index.js"
  },
  "files": [
    "dist",
    "README.md",
    "LICENSE",
    "QUICKSTART.md"
  ],
  "keywords": ["mcp", "wittgenstein", "philosophy", "analysis"],
  "author": "Your Name",
  "license": "MIT",
  "repository": {
    "type": "git",
    "url": "https://github.com/awarth/tractatus_thinking.git"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}
```

## Troubleshooting

### "Package name too similar to existing packages"
- Consider using a scoped package: `@yourname/tractatus-thinking`
- Or choose a unique name: `wittgenstein-mcp-server`

### "You do not have permission to publish"
- Ensure you're logged in: `npm whoami`
- Check package ownership: `npm owner ls tractatus_thinking`

### "Cannot publish over previously published version"
- Bump the version number: `npm version patch`
- Never republish the same version number

## Automated Publishing (GitHub Actions)

Create `.github/workflows/publish.yml`:

```yaml
name: Publish to NPM

on:
  release:
    types: [created]

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          registry-url: 'https://registry.npmjs.org'
      - run: npm ci
      - run: npm run build
      - run: npm test
      - run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{secrets.NPM_TOKEN}}
```

Add NPM_TOKEN to GitHub repository secrets.

## Benefits of NPM Publishing

Once published, users can:

1. **Install globally**: `npm install -g tractatus_thinking`
2. **Use without paths**: No absolute paths in config needed
3. **Auto-updates**: Users get updates with `npm update -g`
4. **Try instantly**: `npx tractatus_thinking` works immediately
5. **Version control**: Users can pin specific versions

---

**Ready to publish?** Follow the steps above to make Wittgenstein Thinking available to the world via npm!