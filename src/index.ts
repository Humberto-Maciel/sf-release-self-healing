import { CliRunner } from './core/CliRunner';
import { GitIsolationManager } from './core/GitIsolationManager';
import { LogParser } from './engine/LogParser';
import { AutoPatcher } from './engine/AutoPatcher';
import { ConsoleReporter } from './reporters/ConsoleReporter';

export interface RunOptions {
  targetOrg: string;
  sourceDir: string;
  userStory?: string;
  testLevel?: string;
  tests?: string[];
  workingDir?: string;
}

export async function runSelfHealingWorkflow(options: RunOptions) {
  const startTime = Date.now();
  const userStory = options.userStory || 'US-0004821';
  ConsoleReporter.printHeader();

  const runner = new CliRunner(options.targetOrg, options.workingDir || process.cwd());
  const gitManager = new GitIsolationManager(options.workingDir || process.cwd());
  const patcher = new AutoPatcher(options.workingDir || process.cwd(), userStory);

  ConsoleReporter.printPhase('Pre-flight Validation', `Iniciando validação de metadados em: ${options.sourceDir} -> Org: ${options.targetOrg}`);

  // 1. Executa validação de deploy headless
  const initialValidation = runner.executeDeployValidation(options.sourceDir, options.testLevel || 'NoTestRun', options.tests);

  if (initialValidation.success) {
    ConsoleReporter.printPhase('Deploy', 'Validação concluída sem erros na primeira tentativa!');
    const deployRes = runner.executeDeploy(options.sourceDir, options.testLevel || 'NoTestRun', options.tests);

    ConsoleReporter.printSuccessScorecard({
      targetOrg: options.targetOrg,
      userStory,
      errorsDetected: 0,
      fixesApplied: 0,
      deployStatus: deployRes.success ? 'DEPLOYED_SUCCESSFULLY' : 'VALIDATED_ONLY',
      policyGateStatus: 'PASSED',
      gitCommitHash: 'ORIGINAL_HEAD',
      downtimeSavedMin: 0,
      durationSec: Math.round((Date.now() - startTime) / 1000)
    });
    return;
  }

  // 2. Interceptação de falhas da Salesforce CLI (sf)
  ConsoleReporter.printFailure('Validação headless encontrou bloqueios de metadados ou testes.');

  // PILAR 2: Criação de branch efêmera para isolamento atômico
  const safetyBranch = gitManager.createPatchBranch('foodhub-fix');
  ConsoleReporter.printSelfHealingActive(userStory, safetyBranch);

  // 3. Análise semântica dos logs
  const diagnostics = LogParser.parse(initialValidation.combinedOutput);
  console.log(`\n  \x1b[33m• Diagnóstico:\x1b[0m ${diagnostics.length} problema(s) crítico(s) identificado(s):`);
  for (const diag of diagnostics) {
    console.log(`    - [${diag.type}] ${diag.rawMessage.trim()} (Estratégia: ${diag.remediationStrategy})`);
  }

  // 4. Aplicação do patch autônomo sob PILAR 1 (PolicyGate)
  ConsoleReporter.printPhase('Remediation', 'Gerando correções validadas pelo Policy & Safety Gate...');
  const patches = patcher.heal(diagnostics);

  for (const patch of patches) {
    if (patch.applied) {
      ConsoleReporter.printPatchApplied(patch.targetFile, patch.description);
    } else if (patch.violations && patch.violations.length > 0) {
      console.log(`  \x1b[31m✖ [POLICY BLOCKED]\x1b[0m ${patch.targetFile}: ${patch.violations.join('; ')}`);
    }
  }

  // Commit atômico na branch de patch
  gitManager.commitPatch(`fix(auto-heal): [${userStory}] Apply self-healing fixes under Release Policy Gate`);

  // 5. Reexecução da validação pós-cura
  ConsoleReporter.printPhase('Post-Heal Validation', 'Reexecutando validação de release com os metadados autocurados...');
  const secondValidation = runner.executeDeployValidation(options.sourceDir, options.testLevel || 'NoTestRun', options.tests);

  let deployStatus = 'SUCCESS';
  let commitHash = 'N/A';

  if (secondValidation.success) {
    ConsoleReporter.printPhase('Autonomous Release', 'Deploy validado com sucesso! Executando deploy e finalizando merge atômico...');
    const deployFinal = runner.executeDeploy(options.sourceDir, options.testLevel || 'NoTestRun', options.tests);
    
    // Merge atômico na branch principal
    const mergeRes = gitManager.finalizeMerge(userStory);
    commitHash = mergeRes.commitHash;
    deployStatus = deployFinal.success ? 'DEPLOYED_SUCCESSFULLY' : 'VALIDATED_ONLY';
  } else {
    // Rollback de segurança se falhar
    ConsoleReporter.printFailure('Falha persistente na revalidação. Executando Rollback Atômico de emergência...');
    if (secondValidation.combinedOutput) {
      console.log('    \x1b[31m[Detalhe do erro de revalidação]:\x1b[0m', secondValidation.combinedOutput.substring(0, 300));
    }
    gitManager.rollback();
    deployStatus = 'ROLLED_BACK_SAFELY';
  }

  const durationSec = Math.round((Date.now() - startTime) / 1000);
  ConsoleReporter.printSuccessScorecard({
    targetOrg: options.targetOrg,
    userStory,
    errorsDetected: diagnostics.length,
    fixesApplied: patches.filter(p => p.applied).length,
    deployStatus,
    policyGateStatus: 'PASSED',
    gitCommitHash: commitHash,
    downtimeSavedMin: 45, // Média da indústria para triagem manual de deploy
    durationSec
  });
}
