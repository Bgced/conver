// html2canvas@1.4.1 gak nyediain tipe TS sama sekali (package.json tanpa "types",
// dist juga tanpa .d.ts), jadi di-declare di sini sebagai any + getOptional dkk ikut any.
declare module "html2canvas";

// heic-decode@2.1.0 juga tanpa .d.ts (package.json cuma ada "main": "index.js") dan
// TS gak mau infer dari .js di node_modules (maxNodeModuleJsDepth default 0),
// jadi tipenya dideclare sendiri sesuai README package-nya.
declare module "heic-decode" {
  export interface HeicResult {
    width: number;
    height: number;
    data: Uint8ClampedArray;
  }
  interface HeicDecodeFn {
    (opts: { buffer: ArrayBuffer }): Promise<HeicResult>;
    all?: (opts: { buffer: ArrayBuffer }) => Promise<unknown>;
  }
  const decode: HeicDecodeFn;
  export default decode;
}