import * as fs from "fs/promises";
import * as path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import { executeCommand, FOUNDRY_PATHS } from "./command.js";


const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function getWorkspaceDir(): string {
  if (process.env.MCP_WORKSPACE_DIR) {
    return process.env.MCP_WORKSPACE_DIR;
  }

  const distUtilsDir = __dirname; 
  const distDir = path.dirname(distUtilsDir); 
  const foundryMcpServerDir = path.dirname(distDir);
  const agentDir = path.dirname(foundryMcpServerDir); 
  return path.join(agentDir, 'WORKSPACE');
}

export const FOUNDRY_WORKSPACE_DIR = getWorkspaceDir();

export async function ensureWorkspaceInitialized(): Promise<string> {
  try {
    await fs.mkdir(FOUNDRY_WORKSPACE_DIR, { recursive: true });
    
    const isForgeProject = await fs.access(path.join(FOUNDRY_WORKSPACE_DIR, 'foundry.toml'))
      .then(() => true)
      .catch(() => false);
    
    if (!isForgeProject) {
      await executeCommand(`cd ${FOUNDRY_WORKSPACE_DIR} && ${FOUNDRY_PATHS.forgePath} init --no-git`);
    }
    
    return FOUNDRY_WORKSPACE_DIR;
  } catch (error) {
    console.error("Error initializing workspace:", error);
    throw error;
  }
}