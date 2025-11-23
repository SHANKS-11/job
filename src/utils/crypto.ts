import crypto from 'crypto';
const ALGO = 'aes-256-cbc';
const KEY = (process.env.MOBILE_ENCRYPTION_KEY || 'change_mobile_key_32_chars_long!!').slice(0,32);
const IV = Buffer.alloc(16, 0);

export const encryptMobile = (plain: string) => {
  const cipher = crypto.createCipheriv(ALGO, Buffer.from(KEY), IV);
  let encrypted = cipher.update(plain, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
};

export const decryptMobile = (enc: string) => {
  try {
    const decipher = crypto.createDecipheriv(ALGO, Buffer.from(KEY), IV);
    let dec = decipher.update(enc, 'hex', 'utf8');
    dec += decipher.final('utf8');
    return dec;
  } catch (err) {
    return null;
  }
};
