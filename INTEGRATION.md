# Integration Guide

This directory contains a modified version of foundry-mcp-server integrated into this project.

## License Compliance

This modified version complies with the MIT license requirements:

**LICENSE file preserved** - Original MIT license is maintained  
**Copyright notice preserved** - Original copyright (c) 2024 Alpha AI Technologies Inc.  
**Attribution documented** - See MODIFICATIONS.md for details  
**Modifications documented** - All changes are tracked and explained  

## Git Integration Options

### Option 1: Direct Inclusion (Current Setup)
The code is directly included in the repository. This is the simplest approach and fully compliant with MIT license.

**Pros:**
- Simple to manage
- No submodule complexity
- Easy to make modifications

**Cons:**
- Larger repository size
- Manual updates from upstream

### Option 2: Git Submodule (Alternative)
If you prefer to track the original repository as a submodule:

```bash
# Remove current directory
rm -rf agent/foundry-mcp-server

# Add as submodule
git submodule add https://github.com/PraneshASP/foundry-mcp-server.git agent/foundry-mcp-server

# Apply modifications
# (your modifications would need to be applied as patches or separate commits)
```

**Pros:**
- Easy to pull upstream updates
- Clear separation of original and modified code

**Cons:**
- More complex setup
- Modifications need to be managed separately (patches or forks)

## Recommended Approach

The current direct inclusion approach is recommended because:
1. MIT license allows it
2. You have made custom modifications
3. Simpler to maintain and deploy
4. No submodule complexity

## Updating from Upstream

If you want to incorporate updates from the original repository:

1. Check the original repository: https://github.com/PraneshASP/foundry-mcp-server
2. Review changes in upstream
3. Manually merge relevant updates
4. Re-apply your modifications (workspace path, cast_rpc tool)
5. Update MODIFICATIONS.md if needed

## Building

```bash
cd agent/foundry-mcp-server
npm install
npm run build
```

The compiled files will be in `dist/` directory.
