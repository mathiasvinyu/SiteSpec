import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export class FolderPickerUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FolderPickerUnavailableError";
  }
}

function runCommand(
  cmd: string,
  args: string[],
  env?: NodeJS.ProcessEnv
): Promise<{ stdout: string; stderr: string; code: number | null; notFound: boolean }> {
  return new Promise((resolve) => {
    execFile(cmd, args, { env: env ? { ...process.env, ...env } : process.env, timeout: 120_000 }, (err, stdout, stderr) => {
      if (!err) {
        resolve({ stdout: String(stdout ?? ""), stderr: String(stderr ?? ""), code: 0, notFound: false });
        return;
      }
      const code = typeof (err as any).code === "number" ? (err as any).code : 1;
      const notFound = (err as any).code === "ENOENT";
      resolve({ stdout: String(stdout ?? ""), stderr: String(stderr ?? err.message ?? ""), code, notFound });
    });
  });
}

function normalizeSelectedDir(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed === "/" || /^[A-Za-z]:[\\/]?$/.test(trimmed)) return path.resolve(trimmed);
  return path.resolve(trimmed.replace(/[\\/]+$/, ""));
}

function existingStartDir(initialDir?: string): string {
  if (!initialDir) return os.homedir();
  let cur = path.resolve(initialDir);
  for (let i = 0; i < 6; i++) {
    if (fs.existsSync(cur)) {
      try {
        if (fs.statSync(cur).isDirectory()) return cur;
      } catch {
        // climb up
      }
    }
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  return os.homedir();
}

/**
 * Opens the native OS folder chooser dialog and returns the selected absolute directory path,
 * or `null` if the user cancelled. Throws `FolderPickerUnavailableError` when no native picker is available.
 */
export async function pickNativeFolder(initialDir?: string, prompt = "Choose Sites folder"): Promise<string | null> {
  const startDir = existingStartDir(initialDir);

  if (process.platform === "darwin") {
    const script = [
      "on run argv",
      "  set promptText to item 1 of argv",
      "  set defaultPath to item 2 of argv",
      '  if defaultPath is not "" then',
      "    try",
      "      return POSIX path of (choose folder with prompt promptText default location (POSIX file defaultPath))",
      "    on error errMsg number errNum",
      "      if errNum is -128 then error errMsg number errNum",
      "      return POSIX path of (choose folder with prompt promptText)",
      "    end try",
      "  else",
      "    return POSIX path of (choose folder with prompt promptText)",
      "  end if",
      "end run"
    ].join("\n");

    const res = await runCommand("osascript", ["-e", script, prompt, startDir]);
    if (res.notFound) {
      throw new FolderPickerUnavailableError("macOS folder chooser (osascript) is not available in this environment.");
    }
    if (res.code === 0) {
      return normalizeSelectedDir(res.stdout);
    }
    if (res.stderr.includes("-128") || /user cancel/i.test(res.stderr)) {
      return null;
    }
    throw new FolderPickerUnavailableError(res.stderr.trim() || "Could not open macOS folder chooser.");
  }

  if (process.platform === "win32") {
    const psScript = [
      "Add-Type -AssemblyName System.Windows.Forms",
      "$dlg = New-Object System.Windows.Forms.FolderBrowserDialog",
      "$dlg.Description = $env:SITESPEC_PICK_PROMPT",
      "$dlg.UseDescriptionForTitle = $true",
      "$dlg.ShowNewFolderButton = $true",
      "if ($env:SITESPEC_PICK_INIT -and (Test-Path $env:SITESPEC_PICK_INIT)) { $dlg.SelectedPath = $env:SITESPEC_PICK_INIT }",
      "if ($dlg.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { Write-Output $dlg.SelectedPath }"
    ].join("; ");

    const res = await runCommand(
      "powershell",
      ["-NoProfile", "-STA", "-Command", psScript],
      { SITESPEC_PICK_PROMPT: prompt, SITESPEC_PICK_INIT: startDir }
    );
    if (res.notFound) {
      throw new FolderPickerUnavailableError("Windows folder chooser (powershell) is not available in this environment.");
    }
    if (res.code === 0) {
      return normalizeSelectedDir(res.stdout);
    }
    return null;
  }

  // Linux / BSD: try zenity, then kdialog
  const zenity = await runCommand("zenity", [
    "--file-selection",
    "--directory",
    `--title=${prompt}`,
    `--filename=${startDir.endsWith("/") ? startDir : `${startDir}/`}`
  ]);
  if (!zenity.notFound) {
    if (zenity.code === 0) return normalizeSelectedDir(zenity.stdout);
    return null;
  }

  const kdialog = await runCommand("kdialog", ["--getexistingdirectory", startDir, "--title", prompt]);
  if (!kdialog.notFound) {
    if (kdialog.code === 0) return normalizeSelectedDir(kdialog.stdout);
    return null;
  }

  throw new FolderPickerUnavailableError("No native folder picker (zenity or kdialog) is installed. Enter the folder path manually.");
}
