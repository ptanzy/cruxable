// Original synthetic 4x3 solid-color and 8x8 seeded noise images; hex is test data only,
// never a delivery encoding or a production asset. Generated with Pillow WebP encoder.
export const lossy = () => Buffer.from('524946463c0000005745425056503820300000003002009d012a0400030001402625a00274ba01f801f80004680000feed4ddffd182e0381efa5ffda5908575ff39c0000', 'hex');
export const transparent = () => Buffer.from('524946466000000057454250565038580a00000010000000030000020000414c50480a000000010750c188084444ff0356503820300000003002009d012a0400030001402625a00274ba01f801f80004680000feed4ddffd182e0381efa5ffda5908575ff39c0000', 'hex');
export const lossless = () => Buffer.from('524946461e000000574542505650384c110000002f038000100750a32257a1828188e87f0000', 'hex');
export const withCRLF = () => Buffer.from('524946469600000057454250565038208a0000003002009d012a0800080001001c25b00274328ac15ceaae6e4f0800febc9fe7dd7573fbd17eee887da438fbe7fec9d82bdc2fad73f7cd5a3a7775fe743b0d0a15cca294fdd0b3e2f2fdb4cd1f53f3b124fff4f7d73fc6e1a20a204e4fdbb955bfcffafd8f6b4ef5352ccc6fcd853f89dfa18755c09b36d774f6d99e3ff593a3e9def620d70c1bdb600000', 'hex');
export function corruptFrame() { const b = lossy(); b.fill(0xff, 30); return b; }
export function chunk(tag, body) { const b = Buffer.alloc(8 + body.length + (body.length & 1)); b.write(tag, 0, 4, 'latin1'); b.writeUInt32LE(body.length, 4); body.copy(b, 8); return b; }
export function riff(...chunks) { const b = Buffer.concat([Buffer.from('RIFF0000WEBP'), ...chunks]); b.writeUInt32LE(b.length - 8, 4); return b; }
