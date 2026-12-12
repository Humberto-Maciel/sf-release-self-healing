#!/usr/bin/env node

const path = require('path');
const { runSelfHealingWorkflow } = require('../dist/index');

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    targetOrg: 'demo@example-dev-org.salesforce.com',
    sourceDir: 'demo-scenarios/foodhub-order',
    userStory: 'US-0004821',
    testLevel: 'NoTestRun',
    tests: []
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--target-org' && args[i + 1]) {
      options.targetOrg = args[i + 1];
      i++;
    } else if (args[i] === '--source' && args[i + 1]) {
      options.sourceDir = args[i + 1];
      i++;
    } else if (args[i] === '--user-story' && args[i + 1]) {
      options.userStory = args[i + 1];
      i++;
    } else if (args[i] === '--test-level' && args[i + 1]) {
      options.testLevel = args[i + 1];
      i++;
    } else if (args[i] === '--tests' && args[i + 1]) {
      options.tests.push(args[i + 1]);
      i++;
    }
  }

  return options;
}

const opts = parseArgs();
runSelfHealingWorkflow({
  targetOrg: opts.targetOrg,
  sourceDir: opts.sourceDir,
  userStory: opts.userStory,
  testLevel: opts.testLevel,
  tests: opts.tests,
  workingDir: path.resolve(__dirname, '..')
}).catch((err) => {
  console.error('\x1b[31mErro crítico na execução do agente:', err.message, '\x1b[0m');
  process.exit(1);
});
