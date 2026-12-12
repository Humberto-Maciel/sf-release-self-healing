import { spawnSync } from 'child_process';

export class GitIsolationManager {
  private workingDir: string;
  private originalBranch: string = 'master';
  private patchBranch: string | null = null;

  constructor(workingDir: string = process.cwd()) {
    this.workingDir = workingDir;
    this.detectCurrentBranch();
  }

  private detectCurrentBranch(): void {
    const res = spawnSync('git', ['branch', '--show-current'], { cwd: this.workingDir, encoding: 'utf-8' });
    if (res.stdout && res.stdout.trim()) {
      this.originalBranch = res.stdout.trim();
    }
  }

  /**
   * Cria e alterna para branch efêmera de autocura
   */
  public createPatchBranch(prefix: string = 'patch'): string {
    const timestamp = Date.now();
    this.patchBranch = `sf-heal/${prefix}-${timestamp}`;
    spawnSync('git', ['checkout', '-b', this.patchBranch], { cwd: this.workingDir });
    return this.patchBranch;
  }

  /**
   * Executa commit atômico dos metadados reparados
   */
  public commitPatch(message: string): boolean {
    spawnSync('git', ['add', '.'], { cwd: this.workingDir });
    const res = spawnSync('git', ['commit', '-m', message], { cwd: this.workingDir, encoding: 'utf-8' });
    return res.status === 0;
  }

  /**
   * Se os Quality Gates e validação passarem, faz squash merge atômico na branch original
   */
  public finalizeMerge(userStory: string = 'US-ENTERPRISE'): { success: boolean; commitHash: string } {
    if (!this.patchBranch) return { success: false, commitHash: '' };

    // Volta para a branch original
    spawnSync('git', ['checkout', this.originalBranch], { cwd: this.workingDir });
    
    // Merge squash
    const mergeMsg = `fix(auto-heal): [${userStory}] Auto-remediated metadata drift under Release Policy Gate`;
    spawnSync('git', ['merge', '--squash', this.patchBranch], { cwd: this.workingDir });
    spawnSync('git', ['commit', '-m', mergeMsg], { cwd: this.workingDir });

    // Pega o hash
    const hashRes = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: this.workingDir, encoding: 'utf-8' });
    const commitHash = hashRes.stdout ? hashRes.stdout.trim() : 'HEAD';

    // Remove branch efêmera
    spawnSync('git', ['branch', '-D', this.patchBranch], { cwd: this.workingDir });
    this.patchBranch = null;

    return { success: true, commitHash };
  }

  /**
   * Rollback atômico: se houver falha após retries, limpa o workspace e restaura o estado original
   */
  public rollback(): void {
    if (this.patchBranch) {
      spawnSync('git', ['reset', '--hard', 'HEAD'], { cwd: this.workingDir });
      spawnSync('git', ['checkout', this.originalBranch], { cwd: this.workingDir });
      spawnSync('git', ['branch', '-D', this.patchBranch], { cwd: this.workingDir });
      this.patchBranch = null;
    }
  }
}
