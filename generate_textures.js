const zlib = require('zlib');
const fs = require('fs');
const path = require('path');

function makePng(pixels) {
    function crc32(buf) {
        const table = [];
        for (let n = 0; n < 256; n++) {
            let c = n;
            for (let k = 0; k < 8; k++) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
            table[n] = c;
        }
        let crc = 0xffffffff;
        for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
        return (crc ^ 0xffffffff) >>> 0;
    }

    function chunk(tag, data) {
        const tagBuf = Buffer.from(tag);
        const lenBuf = Buffer.alloc(4);
        lenBuf.writeUInt32BE(data.length);
        const crcInput = Buffer.concat([tagBuf, data]);
        const crcBuf = Buffer.alloc(4);
        crcBuf.writeUInt32BE(crc32(crcInput));
        return Buffer.concat([lenBuf, tagBuf, data, crcBuf]);
    }

    const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

    const ihdrData = Buffer.alloc(13);
    ihdrData.writeUInt32BE(16, 0);   // width
    ihdrData.writeUInt32BE(16, 4);   // height
    ihdrData[8] = 8;  // bit depth
    ihdrData[9] = 6;  // color type RGBA
    ihdrData[10] = 0; // compression
    ihdrData[11] = 0; // filter
    ihdrData[12] = 0; // interlace
    const ihdr = chunk('IHDR', ihdrData);

    const raw = [];
    for (let row = 0; row < 16; row++) {
        raw.push(0); // filter None
        for (let col = 0; col < 16; col++) {
            const [r, g, b, a] = pixels[row * 16 + col];
            raw.push(r, g, b, a);
        }
    }
    const compressed = zlib.deflateSync(Buffer.from(raw));
    const idat = chunk('IDAT', compressed);
    const iend = chunk('IEND', Buffer.alloc(0));

    return Buffer.concat([sig, ihdr, idat, iend]);
}

const T = [0, 0, 0, 0];

function backpackPixels(body, strap, outline, buckle) {
    const b = body, s = strap, o = outline, k = buckle;
    const grid = [
        [T,T,T,T,T,T,T,T,T,T,T,T,T,T,T,T],
        [T,T,T,T,o,o,o,o,o,o,o,o,T,T,T,T],
        [T,T,T,o,s,s,s,s,s,s,s,s,o,T,T,T],
        [T,T,o,s,s,s,s,s,s,s,s,s,s,o,T,T],
        [T,T,o,o,o,o,o,o,o,o,o,o,o,o,T,T],
        [T,T,o,b,b,b,b,b,b,b,b,b,b,o,T,T],
        [T,T,o,b,k,b,b,b,b,b,b,k,b,o,T,T],
        [T,T,o,b,b,b,b,b,b,b,b,b,b,o,T,T],
        [T,T,o,b,b,b,b,b,b,b,b,b,b,o,T,T],
        [T,T,o,b,b,b,b,b,b,b,b,b,b,o,T,T],
        [T,T,o,b,b,b,b,b,b,b,b,b,b,o,T,T],
        [T,T,o,b,b,b,b,b,b,b,b,b,b,o,T,T],
        [T,T,o,b,b,b,b,b,b,b,b,b,b,o,T,T],
        [T,T,o,b,b,b,b,b,b,b,b,b,b,o,T,T],
        [T,T,o,o,o,o,o,o,o,o,o,o,o,o,T,T],
        [T,T,T,T,T,T,T,T,T,T,T,T,T,T,T,T],
    ];
    return grid.flat();
}

const TIERS = {
    leather:   { body:[139,90,43,255],   strap:[101,60,25,255],   outline:[60,35,10,255],   buckle:[200,170,50,255] },
    copper:    { body:[184,115,51,255],  strap:[139,78,20,255],   outline:[85,45,8,255],    buckle:[220,140,60,255] },
    iron:      { body:[192,192,192,255], strap:[150,150,150,255], outline:[90,90,90,255],   buckle:[230,230,230,255] },
    gold:      { body:[255,215,0,255],   strap:[210,165,0,255],   outline:[130,100,0,255],  buckle:[255,255,200,255] },
    diamond:   { body:[64,224,208,255],  strap:[32,180,165,255],  outline:[0,100,90,255],   buckle:[200,255,250,255] },
    netherite: { body:[68,64,74,255],    strap:[45,42,50,255],    outline:[25,23,28,255],   buckle:[120,115,130,255] },
};

const outDir = path.join(__dirname, 'src', 'main', 'resources', 'assets', 'backpackmod', 'textures', 'item');
fs.mkdirSync(outDir, { recursive: true });

for (const [name, colors] of Object.entries(TIERS)) {
    const pixels = backpackPixels(colors.body, colors.strap, colors.outline, colors.buckle);
    const png = makePng(pixels);
    const outPath = path.join(outDir, `${name}_backpack.png`);
    fs.writeFileSync(outPath, png);
    console.log(`Written: ${outPath}`);
}

console.log('Done.');
