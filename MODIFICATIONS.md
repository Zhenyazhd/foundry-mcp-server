# Modifications to Foundry MCP Server

This directory contains a modified version of [foundry-mcp-server](https://github.com/PraneshASP/foundry-mcp-server) by Pranesh ASP.

## Original Project

- **Repository**: https://github.com/PraneshASP/foundry-mcp-server
- **License**: MIT (see LICENSE file)
- **Original Author**: Pranesh ASP
- **Original Version**: 0.1.5

## Modifications Made

### 1. Workspace Path Change
- **File**: `src/utils/workspace.ts`
- **Change**: Modified workspace directory from `~/.mcp-foundry-workspace` to `agent/WORKSPACE` (relative to project root)
- **Reason**: To integrate with the project's existing workspace structure

### 2. Added Cast RPC Tool
- **File**: `src/tools/cast/rpc.ts` (new file)
- **Change**: Added new `cast_rpc` tool to support arbitrary JSON-RPC calls including `debug_traceTransaction` and other RPC methods
- **Reason**: To enable advanced debugging and transaction tracing capabilities

### 3. Updated Heimdall Output Path
- **File**: `src/tools/heimdall/utils.ts`
- **Change**: Updated default output directory to use the new workspace path
- **Reason**: Consistent workspace management

## License Compliance

This modified version maintains the original MIT license. All original copyright notices and license terms are preserved in the LICENSE file.

## Attribution

Original work by Pranesh ASP. Modifications made for integration with this project.
