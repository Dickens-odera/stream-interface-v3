export interface ReferralValidationResult {
  isValid: boolean;
  reason?: string;
  normalizedCode?: string;
}

export function validateReferralCode(code: string): ReferralValidationResult {
  if (!code || typeof code !== 'string') {
    return { isValid: false, reason: 'Code is required' };
  }

  const trimmed = code.trim();
  
  if (trimmed.length === 0) {
    return { isValid: false, reason: 'Code cannot be empty' };
  }

  // Check for valid prefixes (supporting both old and new format)
  const validPrefixes = ['REF_', 'user_'];
  const hasValidPrefix = validPrefixes.some(prefix => trimmed.startsWith(prefix));
  
  if (!hasValidPrefix) {
    return { isValid: false, reason: 'Invalid code format' };
  }

  // Extract the code part after prefix
  const codePrefix = validPrefixes.find(prefix => trimmed.startsWith(prefix))!;
  const codePart = trimmed.slice(codePrefix.length);
  
  if (codePart.length < 6 || codePart.length > 12) {
    return { isValid: false, reason: 'Invalid code length' };
  }

  // Check for valid characters (alphanumeric, excluding confusing characters)
  const validChars = /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]+$/;
  if (!validChars.test(codePart)) {
    return { isValid: false, reason: 'Invalid characters in code' };
  }

  return { 
    isValid: true, 
    normalizedCode: trimmed.toUpperCase() 
  };
}

export function getTierFromReferralCount(count: number): string {
  if (count >= 30) return 'platinum';
  if (count >= 16) return 'gold';
  if (count >= 6) return 'silver';
  return 'bronze';
}

export function getCommissionRate(tier: string): number {
  switch (tier) {
    case 'platinum': return 0.025; // 2.5%
    case 'gold': return 0.02;      // 2%
    case 'silver': return 0.015;   // 1.5%
    case 'bronze': 
    default: return 0.01;          // 1%
  }
}

export function formatReferralCode(code: string): string {
  // Ensure code is properly formatted with prefix
  const trimmed = code.trim().toUpperCase();
  
  if (trimmed.startsWith('REF_') || trimmed.startsWith('USER_')) {
    return trimmed;
  }
  
  // If no prefix, assume it's a REF_ code
  return `REF_${trimmed}`;
}

// Helper to generate referral links
export function generateReferralLink(code: string, baseUrl?: string): string {
  const appUrl = baseUrl || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const formattedCode = formatReferralCode(code);
  return `${appUrl}/dashboard?ref=${formattedCode}`;
}