export interface DiagnosticError {
  type: 'MISSING_FIELD' | 'APEX_TEST_FAILURE' | 'INVALID_FIELD_DEFINITION' | 'DUPLICATE_METADATA' | 'UNKNOWN';
  rawMessage: string;
  component?: string;
  file?: string;
  line?: number;
  column?: number;
  remediationStrategy: string;
  details?: Record<string, any>;
}

export class LogParser {
  /**
   * Analisa os logs retornados (JSON ou texto bruto) da Salesforce CLI (sf)
   */
  public static parse(output: string): DiagnosticError[] {
    const diagnostics: DiagnosticError[] = [];

    // 1. Tentar parsear saída JSON estruturada
    try {
      const parsed = JSON.parse(output);
      if (parsed.result && parsed.result.details) {
        const details = parsed.result.details;

        // Erros de componentes de metadados
        if (details.componentFailures && Array.isArray(details.componentFailures)) {
          for (const failure of details.componentFailures) {
            diagnostics.push(this.categorizeFailure(failure.problem, failure.fileName, failure.lineNumber, failure.columnNumber));
          }
        }

        // Erros de testes unitários Apex
        if (details.runTestResult && details.runTestResult.failures && Array.isArray(details.runTestResult.failures)) {
          for (const testFailure of details.runTestResult.failures) {
            diagnostics.push({
              type: 'APEX_TEST_FAILURE',
              rawMessage: `${testFailure.name}.${testFailure.methodName}: ${testFailure.message}`,
              component: testFailure.name,
              remediationStrategy: 'INJECT_MOCK_FIXTURE_OR_FIX_ASSERTION',
              details: {
                stackTrace: testFailure.stackTrace,
                method: testFailure.methodName
              }
            });
          }
        }
      } else if (parsed.message) {
        diagnostics.push(this.categorizeFailure(parsed.message));
      }
    } catch {
      // 2. Fallback para Regex em texto não estruturado/logs do console
      const lines = output.split('\n');
      for (const line of lines) {
        if (line.includes('Error') || line.includes('In field:') || line.includes('Variable does not exist') || line.includes('No such column')) {
          diagnostics.push(this.categorizeFailure(line.trim()));
        }
      }
    }

    if (diagnostics.length === 0 && (output.includes('Error') || output.includes('FAILED'))) {
      diagnostics.push({
        type: 'UNKNOWN',
        rawMessage: output.substring(0, 300),
        remediationStrategy: 'GENERIC_INSPECTION'
      });
    }

    return diagnostics;
  }

  private static categorizeFailure(problem: string, fileName?: string, line?: number, col?: number): DiagnosticError {
    // Caso 1: Campo ausente / Variable does not exist
    const missingFieldMatch = problem.match(/(?:Variable does not exist|No such column|Invalid field|Field does not exist)[:\s]*([a-zA-Z0-9_]+)/i);
    if (missingFieldMatch || problem.includes('does not exist')) {
      const fieldName = missingFieldMatch ? missingFieldMatch[1] : undefined;
      return {
        type: 'MISSING_FIELD',
        rawMessage: problem,
        component: fieldName,
        file: fileName,
        line,
        column: col,
        remediationStrategy: 'SYNTHESIZE_CUSTOM_FIELD_METADATA',
        details: { fieldName }
      };
    }

    // Caso 2: Falha de assertiva / regra de negócio em teste unitário
    if (problem.toLowerCase().includes('assertion') || problem.toLowerCase().includes('system.assertexception')) {
      return {
        type: 'APEX_TEST_FAILURE',
        rawMessage: problem,
        file: fileName,
        line,
        column: col,
        remediationStrategy: 'ADJUST_TEST_DATA_FIXTURE'
      };
    }

    // Caso 3: Definição inválida de campo / incompatibilidade de metadado
    if (problem.includes('must specify either a formula or') || problem.includes('ValidationFormula')) {
      return {
        type: 'INVALID_FIELD_DEFINITION',
        rawMessage: problem,
        file: fileName,
        line,
        column: col,
        remediationStrategy: 'REPAIR_XML_FIELD_DEFINITION'
      };
    }

    return {
      type: 'UNKNOWN',
      rawMessage: problem,
      file: fileName,
      line,
      column: col,
      remediationStrategy: 'MANUAL_OR_AI_AGENT_REVIEW'
    };
  }
}
