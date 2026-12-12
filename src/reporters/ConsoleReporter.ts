export class ConsoleReporter {
  public static printHeader(): void {
    console.log('\x1b[36m================================================================================\x1b[0m');
    console.log('\x1b[1m\x1b[32m       🚀 SF RELEASE SELF-HEALING ENGINE\x1b[0m');
    console.log('\x1b[35m         Enterprise Quality Gates | Git Atomic Safety | Policy Gate Guard\x1b[0m');
    console.log('\x1b[36m================================================================================\x1b[0m\n');
  }

  public static printPhase(phase: string, message: string): void {
    console.log(`\x1b[33m[PHASE: ${phase.toUpperCase()}]\x1b[0m ${message}`);
  }

  public static printFailure(message: string): void {
    console.log(`\x1b[31m✖ [DEPLOY VALIDATION FAILED]\x1b[0m ${message}`);
  }

  public static printSelfHealingActive(userStory: string, branch: string): void {
    console.log('\n\x1b[1m\x1b[35m⚙  SF RELEASE ENGINE INTERCEPTED ERROR — ACTIVATING ATOMIC SELF-HEALING...\x1b[0m');
    console.log(`  \x1b[90m↳ Target Story : ${userStory}\x1b[0m`);
    console.log(`  \x1b[90m↳ Safety Branch: ${branch}\x1b[0m`);
  }

  public static printPatchApplied(file: string, description: string): void {
    console.log(`\x1b[32m✔ [AUTONOMOUS FIX APPLIED]\x1b[0m ${file}`);
    console.log(`  \x1b[90m↳ ${description}\x1b[0m`);
  }

  public static printSuccessScorecard(summary: {
    targetOrg: string;
    userStory: string;
    errorsDetected: number;
    fixesApplied: number;
    deployStatus: string;
    policyGateStatus: 'PASSED' | 'FAILED';
    gitCommitHash: string;
    downtimeSavedMin: number;
    durationSec: number;
  }): void {
    console.log('\n\x1b[32m================================================================================\x1b[0m');
    console.log('\x1b[1m\x1b[32m                     🏆 SF AUTONOMOUS RELEASE GOVERNANCE SCORECARD\x1b[0m');
    console.log('\x1b[32m================================================================================\x1b[0m');
    console.log(`  🎯 Target Org        : \x1b[1m${summary.targetOrg}\x1b[0m`);
    console.log(`  📑 User Story      : \x1b[36m${summary.userStory}\x1b[0m [Quality Gate Approved]`);
    console.log(`  🔍 Errors Intercepted: \x1b[31m${summary.errorsDetected}\x1b[0m`);
    console.log(`  🛠 Self-Healing Fixes : \x1b[32m${summary.fixesApplied}\x1b[0m`);
    console.log(`  🛡 Policy & Safety   : \x1b[1m\x1b[32m${summary.policyGateStatus} (Anti-Cheat & Schema Validated)\x1b[0m`);
    console.log(`  🔒 Git Atomic State  : \x1b[33mCommit ${summary.gitCommitHash} (Squash-merged)\x1b[0m`);
    console.log(`  💡 Downtime Evitado  : \x1b[1m\x1b[32m~${summary.downtimeSavedMin} minutos de triagem de release\x1b[0m`);
    console.log(`  🚀 Final Status      : \x1b[1m\x1b[32m${summary.deployStatus}\x1b[0m`);
    console.log(`  ⏱ Total Execution   : ${summary.durationSec}s`);
    console.log('\x1b[32m================================================================================\x1b[0m\n');
  }
}
