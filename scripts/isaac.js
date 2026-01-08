/**
 * ISAAC-64 伪随机数生成器 - JavaScript 移植版
 * 原始 Go 代码来自: https://github.com/Hanson/WechatSphDecrypt/blob/main/decrypt.go
 * 用于微信视频号加密视频的解密
 */

class RandCtx64 {
  constructor() {
    this.randCnt = 255n;
    this.seed = new BigUint64Array(256);
    this.mm = new BigUint64Array(256);
    this.aa = 0n;
    this.bb = 0n;
    this.cc = 0n;
  }

  /**
   * 生成下一个随机数
   * @returns {bigint}
   */
  isaacRandom() {
    const result = this.seed[Number(this.randCnt)];
    if (this.randCnt === 0n) {
      this.isAAC64();
      this.randCnt = 255n;
    } else {
      this.randCnt--;
    }
    return result;
  }

  /**
   * ISAAC-64 核心算法
   */
  isAAC64() {
    this.cc++;
    this.bb = (this.bb + this.cc) & 0xFFFFFFFFFFFFFFFFn;

    for (let i = 0; i < 256; i++) {
      let x = this.mm[i];
      switch (i % 4) {
        case 0:
          this.aa = ~(this.aa ^ (this.aa << 21n)) & 0xFFFFFFFFFFFFFFFFn;
          break;
        case 1:
          this.aa = (this.aa ^ (this.aa >> 5n)) & 0xFFFFFFFFFFFFFFFFn;
          break;
        case 2:
          this.aa = (this.aa ^ (this.aa << 12n)) & 0xFFFFFFFFFFFFFFFFn;
          break;
        case 3:
          this.aa = (this.aa ^ (this.aa >> 33n)) & 0xFFFFFFFFFFFFFFFFn;
          break;
      }

      this.aa = (this.aa + this.mm[(i + 128) % 256]) & 0xFFFFFFFFFFFFFFFFn;
      const y = (this.mm[Number((x >> 3n) % 256n)] + this.aa + this.bb) & 0xFFFFFFFFFFFFFFFFn;
      this.mm[i] = y;
      this.bb = (this.mm[Number((y >> 11n) % 256n)] + x) & 0xFFFFFFFFFFFFFFFFn;
      this.seed[i] = this.bb;
    }
  }
}

/**
 * 混合函数
 */
function mix(arr) {
  arr[0] = (arr[0] - arr[4]) & 0xFFFFFFFFFFFFFFFFn;
  arr[5] = (arr[5] ^ (arr[7] >> 9n)) & 0xFFFFFFFFFFFFFFFFn;
  arr[7] = (arr[7] + arr[0]) & 0xFFFFFFFFFFFFFFFFn;
  arr[1] = (arr[1] - arr[5]) & 0xFFFFFFFFFFFFFFFFn;
  arr[6] = (arr[6] ^ (arr[0] << 9n)) & 0xFFFFFFFFFFFFFFFFn;
  arr[0] = (arr[0] + arr[1]) & 0xFFFFFFFFFFFFFFFFn;
  arr[2] = (arr[2] - arr[6]) & 0xFFFFFFFFFFFFFFFFn;
  arr[7] = (arr[7] ^ (arr[1] >> 23n)) & 0xFFFFFFFFFFFFFFFFn;
  arr[1] = (arr[1] + arr[2]) & 0xFFFFFFFFFFFFFFFFn;
  arr[3] = (arr[3] - arr[7]) & 0xFFFFFFFFFFFFFFFFn;
  arr[0] = (arr[0] ^ (arr[2] << 15n)) & 0xFFFFFFFFFFFFFFFFn;
  arr[2] = (arr[2] + arr[3]) & 0xFFFFFFFFFFFFFFFFn;
  arr[4] = (arr[4] - arr[0]) & 0xFFFFFFFFFFFFFFFFn;
  arr[1] = (arr[1] ^ (arr[3] >> 14n)) & 0xFFFFFFFFFFFFFFFFn;
  arr[3] = (arr[3] + arr[4]) & 0xFFFFFFFFFFFFFFFFn;
  arr[5] = (arr[5] - arr[1]) & 0xFFFFFFFFFFFFFFFFn;
  arr[2] = (arr[2] ^ (arr[4] << 20n)) & 0xFFFFFFFFFFFFFFFFn;
  arr[4] = (arr[4] + arr[5]) & 0xFFFFFFFFFFFFFFFFn;
  arr[6] = (arr[6] - arr[2]) & 0xFFFFFFFFFFFFFFFFn;
  arr[3] = (arr[3] ^ (arr[5] >> 17n)) & 0xFFFFFFFFFFFFFFFFn;
  arr[5] = (arr[5] + arr[6]) & 0xFFFFFFFFFFFFFFFFn;
  arr[7] = (arr[7] - arr[3]) & 0xFFFFFFFFFFFFFFFFn;
  arr[4] = (arr[4] ^ (arr[6] << 14n)) & 0xFFFFFFFFFFFFFFFFn;
  arr[6] = (arr[6] + arr[7]) & 0xFFFFFFFFFFFFFFFFn;
}

/**
 * 初始化 ISAAC-64 上下文
 * @param {RandCtx64} ctx
 * @param {bigint} encKey
 */
function rand64Init(ctx, encKey) {
  const golden = 0x9e3779b97f4a7c13n;
  const arr = new BigUint64Array(8);
  for (let i = 0; i < 8; i++) arr[i] = golden;

  ctx.seed[0] = encKey;
  for (let i = 1; i < 256; i++) ctx.seed[i] = 0n;

  // 4 轮预混合
  for (let i = 0; i < 4; i++) mix(arr);

  // 第一轮初始化
  for (let i = 0; i < 256; i += 8) {
    for (let j = 0; j < 8; j++) {
      arr[j] = (arr[j] + ctx.seed[i + j]) & 0xFFFFFFFFFFFFFFFFn;
    }
    mix(arr);
    for (let j = 0; j < 8; j++) {
      ctx.mm[i + j] = arr[j];
    }
  }

  // 第二轮初始化
  for (let i = 0; i < 256; i += 8) {
    for (let j = 0; j < 8; j++) {
      arr[j] = (arr[j] + ctx.mm[i + j]) & 0xFFFFFFFFFFFFFFFFn;
    }
    mix(arr);
    for (let j = 0; j < 8; j++) {
      ctx.mm[i + j] = arr[j];
    }
  }

  ctx.isAAC64();
}

/**
 * 创建 ISAAC-64 实例
 * @param {bigint} encKey - 加密密钥
 * @returns {RandCtx64}
 */
function createISAacInst(encKey) {
  const ctx = new RandCtx64();
  rand64Init(ctx, encKey);
  return ctx;
}

/**
 * 将 BigInt 转换为 8 字节大端序数组
 * @param {bigint} num
 * @returns {Uint8Array}
 */
function bigIntToBytes(num) {
  const bytes = new Uint8Array(8);
  for (let i = 0; i < 8; i++) {
    bytes[i] = Number((num >> BigInt((7 - i) * 8)) & 0xFFn);
  }
  return bytes;
}

/**
 * 解密视频数据
 * @param {Uint8Array} data - 加密的视频数据
 * @param {number} encLen - 需要解密的长度
 * @param {bigint} key - 解密密钥
 * @returns {Uint8Array} 解密后的数据
 */
function decryptData(data, encLen, key) {
  if (!data || data.length === 0 || data.length < encLen) {
    return data;
  }

  const aaInst = createISAacInst(key);
  const result = new Uint8Array(data);

  for (let i = 0; i < encLen; i += 8) {
    const randNumber = aaInst.isaacRandom();
    const tempNumber = bigIntToBytes(randNumber);

    for (let j = 0; j < 8; j++) {
      const realIndex = i + j;
      if (realIndex >= encLen) break;
      result[realIndex] ^= tempNumber[j];
    }
  }

  return result;
}

/**
 * 生成解密数组 (用于流式解密)
 * @param {bigint} key - 解密密钥
 * @param {number} length - 数组长度
 * @returns {Uint8Array}
 */
function generateDecryptorArray(key, length = 131072) {
  const aaInst = createISAacInst(key);
  const arr = new Uint8Array(length);

  for (let i = 0; i < length; i += 8) {
    const randNumber = aaInst.isaacRandom();
    const tempNumber = bigIntToBytes(randNumber);
    for (let j = 0; j < 8 && i + j < length; j++) {
      arr[i + j] = tempNumber[j];
    }
  }

  return arr;
}

// 导出供 Surge 脚本使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { decryptData, generateDecryptorArray, createISAacInst };
}
