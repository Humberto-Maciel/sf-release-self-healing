import { spawnSync, SpawnSyncReturns } from 'child_process';

export interface CliExecutionResult {
  command: string;
  args: string[];
  success: boolean;
  code: number | null;
  stdout: string;
  stderr: string;
  combinedOutput: string;
  sourceCli: 'sf-cli';
}

export class CliRunner {
  private targetOrg: string;
  private workingDir: string;

  constructor(targetOrg: string, workingDir: string = process.cwd()) {
    this.targetOrg = targetOrg;
    this.workingDir = workingDir;
  }

  public runCommand(cmd: string, args: string[]): SpawnSyncReturns<string> {
    return spawnSync(cmd, args, {
      cwd: this.workingDir,
      encoding: 'utf-8',
      shell: true,
      maxBuffer: 1024 * 1024 * 10 // 10MB
    });
  }

  /**
   * Executa validação de deploy headless via Salesforce CLI ('sf').
   */
  public executeDeployValidation(metadataPath: string, testLevel: string = 'RunLocalTests', tests?: string[]): CliExecutionResult {
    // Executa validação headless via Salesforce CLI ('sf')
    let sfArgs: string[] = [];
    if (testLevel === 'NoTestRun') {
      sfArgs = [
        'project',
        'deploy',
        'start',
        '--dry-run',
        '--source-dir',
        metadataPath,
        '--target-org',
        this.targetOrg,
        '--test-level',
        'NoTestRun',
        '--json'
      ];
    } else {
      sfArgs = [
        'project',
        'deploy',
        'start',
        '--dry-run',
        '--source-dir',
        metadataPath,
        '--target-org',
        this.targetOrg,
        '--test-level',
        testLevel,
        '--json'
      ];
      if (testLevel === 'RunSpecifiedTests' && tests && tests.length > 0) {
        for (const t of tests) {
          sfArgs.push('--tests', t);
        }
      }
    }

    const sfRes = this.runCommand('sf', sfArgs);
    const combined = `${sfRes.stdout || ''}\n${sfRes.stderr || ''}`;

    return {
      command: 'sf ' + sfArgs.join(' '),
      args: sfArgs,
      success: sfRes.status === 0,
      code: sfRes.status,
      stdout: sfRes.stdout || '',
      stderr: sfRes.stderr || '',
      combinedOutput: combined,
      sourceCli: 'sf-cli'
    };
  }

  /**
   * Executa deploy definitivo após autocorreção
   */
  public executeDeploy(metadataPath: string, testLevel: string = 'NoTestRun', tests?: string[]): CliExecutionResult {
    // Executa deploy definitivo via Salesforce CLI ('sf')

    const sfArgs = [
      'project',
      'deploy',
      'start',
      '--source-dir',
      metadataPath,
      '--target-org',
      this.targetOrg,
      '--test-level',
      testLevel,
      '--json'
    ];
    if (testLevel === 'RunSpecifiedTests' && tests && tests.length > 0) {
      for (const t of tests) {
        sfArgs.push('--tests', t);
      }
    }

    const sfRes = this.runCommand('sf', sfArgs);
    return {
      command: 'sf ' + sfArgs.join(' '),
      args: sfArgs,
      success: sfRes.status === 0,
      code: sfRes.status,
      stdout: sfRes.stdout || '',
      stderr: sfRes.stderr || '',
      combinedOutput: `${sfRes.stdout || ''}\n${sfRes.stderr || ''}`,
      sourceCli: 'sf-cli'
    };
  }
}
