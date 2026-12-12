import * as fs from 'fs';
import * as path from 'path';

export interface PolicyValidationResult {
  passed: boolean;
  violations: string[];
}

export class PolicyGate {
  private static FORBIDDEN_FILE_PATTERNS = [
    /@RestResource/i,
    /Auth/i,
    /Certificate/i,
    /NamedCredential/i
  ];

  /**
   * Avalia conformidade estrita de segurança antes de aplicar patches
   */
  public static validateApexPatch(filePath: string, originalContent: string, patchedContent: string): PolicyValidationResult {
    const violations: string[] = [];

    // 1. Regra de Restrição de Escopo: Proibir mutações cegas em classes sensíveis
    for (const pattern of this.FORBIDDEN_FILE_PATTERNS) {
      if (pattern.test(originalContent)) {
        violations.push(`Scope Violation: Arquivo sensível protegido por política de segurança (${pattern.toString()}). Autocura bloqueada.`);
      }
    }

    // 2. Regra Anti-Cheat de Testes: Proibir remoção/desativação de asserts ou anotações @isTest
    const assertKeywords = ['Assert.areEqual', 'Assert.isTrue', 'Assert.isFalse', 'System.assertEquals', 'System.assertNotEquals', 'System.assert'];
    
    for (const kw of assertKeywords) {
      const origCount = (originalContent.match(new RegExp(kw, 'g')) || []).length;
      const patchedCount = (patchedContent.match(new RegExp(kw, 'g')) || []).length;
      
      if (patchedCount < origCount) {
        violations.push(`Anti-Cheat Policy: Tentativa de remoção ou comentário de asserção de teste detectada para '${kw}'.`);
      }
    }

    if (originalContent.includes('@isTest') && !patchedContent.includes('@isTest')) {
      violations.push('Anti-Cheat Policy: Proibida remoção da anotação @isTest.');
    }

    return {
      passed: violations.length === 0,
      violations
    };
  }

  /**
   * Valida metadados XML sintetizados (ex: CustomField)
   */
  public static validateMetadataXml(xmlContent: string, userStory?: string): PolicyValidationResult {
    const violations: string[] = [];

    // Tag obrigatória de auditoria
    if (!xmlContent.includes('<description>')) {
      violations.push('Schema Governance: Todo metadado sintetizado deve conter a tag <description> auditável.');
    }

    if (!xmlContent.includes('SF Release Self-Healing Engine')) {
      violations.push('Schema Governance: A tag <description> deve conter assinatura do SF Release Self-Healing Engine.');
    }

    return {
      passed: violations.length === 0,
      violations
    };
  }
}
