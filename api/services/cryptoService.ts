import crypto from 'crypto';

export function sha256(data: Buffer | string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function generateAesKey(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function aesEncrypt(
  dataBuffer: Buffer,
  keyHex: string,
): { encrypted: Buffer; iv: string } {
  const key = Buffer.from(keyHex, 'hex');
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  const encrypted = Buffer.concat([cipher.update(dataBuffer), cipher.final()]);
  return { encrypted, iv: iv.toString('hex') };
}

export function aesDecrypt(
  encryptedBuffer: Buffer,
  keyHex: string,
  ivHex: string,
): Buffer {
  const key = Buffer.from(keyHex, 'hex');
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  return Buffer.concat([decipher.update(encryptedBuffer), decipher.final()]);
}

export function generateRsaKeyPair(): { publicKey: string; privateKey: string } {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  return { publicKey, privateKey };
}

export function signData(privateKeyPem: string, dataString: string): string {
  const sign = crypto.createSign('SHA256');
  sign.update(dataString);
  sign.end();
  const privateKeyObj = crypto.createPrivateKey({
    key: privateKeyPem,
    format: 'pem',
    type: 'pkcs8',
  });
  return sign.sign(privateKeyObj, 'base64');
}

export function verifySignature(
  publicKeyPem: string,
  dataString: string,
  signatureBase64: string,
): boolean {
  const verify = crypto.createVerify('SHA256');
  verify.update(dataString);
  verify.end();
  const publicKeyObj = crypto.createPublicKey({
    key: publicKeyPem,
    format: 'pem',
    type: 'spki',
  });
  return verify.verify(publicKeyObj, signatureBase64, 'base64');
}

export function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 32);
  return { hash: derivedKey.toString('hex'), salt };
}

export function verifyPassword(
  password: string,
  hash: string,
  salt: string,
): boolean {
  const derivedKey = crypto.scryptSync(password, salt, 32);
  return derivedKey.toString('hex') === hash;
}
