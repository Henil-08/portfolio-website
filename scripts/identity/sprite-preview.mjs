import sharp from "sharp";
import { createJiti } from "jiti";
const jiti = createJiti(import.meta.url);
const { frame, W, H, BASE } = await jiti.import("../../app/docs/identity/sprite.ts");
for (const [i, r] of BASE.entries()) if (r.length !== W) console.log("row", i, "len", r.length);
const pal = { K: [17, 17, 20], H: [58, 58, 66], S: [214, 160, 122], D: [178, 122, 90], W: [250, 248, 244], N: [27, 39, 74], L: [52, 70, 122] };
const S = 14, names = ["idle", "blink", "left", "talk"];
const img = Buffer.alloc(W * S * names.length * H * S * 3, 243);
const WW = W * S * names.length;
names.forEach((n, f) => {
  const g = frame(n);
  for (let y = 0; y < H * S; y++) for (let x = 0; x < W * S; x++) {
    const c = pal[g[Math.floor(y / S)][Math.floor(x / S)]];
    if (c) img.set(c, (y * WW + f * W * S + x) * 3);
  }
});
await sharp(img, { raw: { width: WW, height: H * S, channels: 3 } }).png().toFile(process.argv[2]);
