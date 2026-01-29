import { z } from "zod";
import { exec } from "child_process";
import { promisify } from "util";
import * as fs from "fs/promises";
import * as path from "path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { checkFoundryInstalled, FOUNDRY_PATHS, FOUNDRY_NOT_INSTALLED_ERROR } from "../../utils/command.js";
import { resolveRpcUrl } from "../../utils/rpc.js";
import { FOUNDRY_WORKSPACE_DIR } from "../../utils/workspace.js";

const execAsync = promisify(exec);

export function registerCastRpcTool(server: McpServer): void {
  server.tool(
    "cast_rpc",
    `Execute a raw JSON-RPC call using Cast.
Supports debug_traceTransaction, anvil_impersonateAccount, eth_getBalance, etc.

IMPORTANT: For large responses (like debug_traceTransaction), use outputFile parameter
to save result to a file instead of returning it in context. This avoids context overflow.

Example for tracing:
  method: "debug_traceTransaction"
  params: ["0x..txhash..", '{"tracer":"callTracer"}']
  outputFile: "trace.json"`,
    {
      method: z.string().describe("RPC method name (e.g., 'debug_traceTransaction', 'anvil_impersonateAccount', 'eth_getBalance')"),
      params: z.array(z.union([z.string(), z.number(), z.boolean()])).optional().describe("RPC method parameters as an array. For complex objects (like tracer config), pass as JSON string"),
      rpcUrl: z.string().optional().describe("JSON-RPC URL (default: http://localhost:8545)"),
      outputFile: z.string().optional().describe("Save result to file (recommended for large responses like traces). Path relative to WORKSPACE or absolute."),
    },
    async ({ method, params = [], rpcUrl, outputFile }) => {
      const installed = await checkFoundryInstalled();
      if (!installed) {
        return {
          content: [{ type: "text", text: FOUNDRY_NOT_INSTALLED_ERROR }],
          isError: true
        };
      }

      const resolvedRpcUrl = await resolveRpcUrl(rpcUrl);

      // Build the cast rpc command
      let command = `${FOUNDRY_PATHS.castPath} rpc ${method}`;

      // Add parameters
      for (const param of params) {
        if (typeof param === 'string' && (param.trim().startsWith('{') || param.trim().startsWith('['))) {
          command += ` '${param}'`;
        } else {
          command += ` ${String(param)}`;
        }
      }

      if (resolvedRpcUrl) {
        command += ` --rpc-url "${resolvedRpcUrl}"`;
      }

      // If outputFile specified, save to file instead of returning in context
      if (outputFile) {
        const outputPath = path.isAbsolute(outputFile)
          ? outputFile
          : path.join(FOUNDRY_WORKSPACE_DIR, outputFile);

        // Ensure directory exists
        await fs.mkdir(path.dirname(outputPath), { recursive: true });

        try {
          const { stdout, stderr } = await execAsync(command, {
            maxBuffer: 500 * 1024 * 1024 // 500MB buffer for large traces
          });

          if (stderr && !stdout) {
            return {
              content: [{ type: "text", text: `RPC call failed: ${stderr}` }],
              isError: true
            };
          }

          // Write result to file
          await fs.writeFile(outputPath, stdout, 'utf8');

          // Get file stats
          const stats = await fs.stat(outputPath);
          const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);
          const fileSizeKB = (stats.size / 1024).toFixed(2);
          const sizeDisplay = stats.size > 1024 * 1024 ? `${fileSizeMB} MB` : `${fileSizeKB} KB`;

          return {
            content: [{
              type: "text",
              text: `RPC call ${method} completed successfully!

📁 Output saved to: ${outputPath}
📊 File size: ${sizeDisplay}

Use filesystem tools to read the file for analysis.`
            }]
          };
        } catch (error) {
          return {
            content: [{
              type: "text",
              text: `RPC call failed: ${error instanceof Error ? error.message : String(error)}`
            }],
            isError: true
          };
        }
      }

      // Standard execution (return result in context)
      try {
        const { stdout, stderr } = await execAsync(command, { maxBuffer: 10 * 1024 * 1024 });

        if (stderr && !stdout) {
          return {
            content: [{ type: "text", text: `RPC call failed: ${stderr}` }],
            isError: true
          };
        }

        return {
          content: [{
            type: "text",
            text: `RPC call ${method} result:\n${stdout}`
          }]
        };
      } catch (error) {
        return {
          content: [{
            type: "text",
            text: `RPC call failed: ${error instanceof Error ? error.message : String(error)}`
          }],
          isError: true
        };
      }
    }
  );
}
