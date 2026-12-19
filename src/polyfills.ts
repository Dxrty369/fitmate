// Поліфіли, потрібні до завантаження three.js / GLTFLoader у React Native.

const g = globalThis as unknown as {
  process?: { emitWarning?: (...args: unknown[]) => void };
  TextDecoder?: unknown;
};

// three.cjs викликає process.emitWarning при завантаженні, а в RN цього методу немає.
if (g.process && typeof g.process.emitWarning !== 'function') {
  g.process.emitWarning = () => {
    // попередження three.js у RN не потрібне
  };
}

// Hermes може не мати TextDecoder, який використовує GLTFLoader для JSON-чанка GLB.
if (typeof g.TextDecoder === 'undefined') {
  class SimpleTextDecoder {
    decode(input?: ArrayBuffer | ArrayBufferView): string {
      if (!input) return '';
      const bytes =
        input instanceof ArrayBuffer
          ? new Uint8Array(input)
          : new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
      let out = '';
      for (let i = 0; i < bytes.length; ) {
        const b = bytes[i];
        if (b < 0x80) {
          out += String.fromCharCode(b);
          i += 1;
        } else if (b < 0xe0) {
          out += String.fromCharCode(((b & 0x1f) << 6) | (bytes[i + 1] & 0x3f));
          i += 2;
        } else if (b < 0xf0) {
          out += String.fromCharCode(
            ((b & 0x0f) << 12) | ((bytes[i + 1] & 0x3f) << 6) | (bytes[i + 2] & 0x3f),
          );
          i += 3;
        } else {
          const cp =
            ((b & 0x07) << 18) |
            ((bytes[i + 1] & 0x3f) << 12) |
            ((bytes[i + 2] & 0x3f) << 6) |
            (bytes[i + 3] & 0x3f);
          out += String.fromCodePoint(cp);
          i += 4;
        }
      }
      return out;
    }
  }
  g.TextDecoder = SimpleTextDecoder;
}
