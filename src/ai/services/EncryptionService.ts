/**
 * EncryptionService provides obfuscation/encryption for API keys stored in localStorage.
 * Prevents plain-text exposure in browser developer tools while executing entirely client-side.
 */
class EncryptionService {
  private static SECRET_SALT = 'DEMAGH_DARSH_AI_OS_SECURE_SALT_v1';

  /**
   * Simple XOR + Base64 obfuscation for local key persistence
   */
  public encrypt(plainText: string): string {
    if (!plainText) return '';
    try {
      const textToChars = (text: string) => text.split('').map((c) => c.charCodeAt(0));
      const byteHex = (n: number) => ('0' + Number(n).toString(16)).substr(-2);
      const applySaltToChar = (code: number) =>
        textToChars(EncryptionService.SECRET_SALT).reduce((a, b) => a ^ b, code);

      return plainText
        .split('')
        .map(textToChars)
        .map((c) => applySaltToChar(c[0]))
        .map(byteHex)
        .join('');
    } catch {
      return btoa(plainText);
    }
  }

  /**
   * Decrypt encrypted string
   */
  public decrypt(cipherText: string): string {
    if (!cipherText) return '';
    try {
      const textToChars = (text: string) => text.split('').map((c) => c.charCodeAt(0));
      const applySaltToChar = (code: number) =>
        textToChars(EncryptionService.SECRET_SALT).reduce((a, b) => a ^ b, code);

      return (cipherText.match(/.{1,2}/g) || [])
        .map((hex) => parseInt(hex, 16))
        .map(applySaltToChar)
        .map((charCode) => String.fromCharCode(charCode))
        .join('');
    } catch {
      try {
        return atob(cipherText);
      } catch {
        return cipherText;
      }
    }
  }

  /**
   * Helper to mask API keys for UI display (e.g., "sk-...a8F9")
   */
  public maskApiKey(key: string): string {
    if (!key) return '';
    if (key.length <= 8) return '••••••••';
    const prefix = key.slice(0, 4);
    const suffix = key.slice(-4);
    return `${prefix}••••••••${suffix}`;
  }
}

export const encryptionService = new EncryptionService();
