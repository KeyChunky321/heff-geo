// Erzeugt ZIP-Dateien ohne Fremdbibliothek (Methode „gespeichert“, ohne Kompression).
// Für den Sammel-Export: PNG-Dateien sind bereits komprimiert, SVG-Dateien sind klein.
//
//   const blob = createZip([{ name: "a.png", data: Uint8Array | string }, ...]);

const TABLE = (() => {

    const table = new Uint32Array(256);

    for (let n = 0; n < 256; n++) {

        let c = n;

        for (let k = 0; k < 8; k++) {
            c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
        }

        table[n] = c >>> 0;
    }

    return table;
})();

export function crc32(bytes) {

    let crc = 0xFFFFFFFF;

    for (let i = 0; i < bytes.length; i++) {
        crc = TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }

    return (crc ^ 0xFFFFFFFF) >>> 0;
}

function dosDateTime(date) {

    const year = Math.max(1980, date.getFullYear());

    const time = (date.getHours() << 11) |
        (date.getMinutes() << 5) |
        (date.getSeconds() >> 1);

    const day = ((year - 1980) << 9) |
        ((date.getMonth() + 1) << 5) |
        date.getDate();

    return { time, day };
}

export function createZip(files, date = new Date()) {

    const encoder = new TextEncoder();
    const { time, day } = dosDateTime(date);

    const parts = [];
    const central = [];

    let offset = 0;

    const used = new Set();

    files.forEach(file => {

        // Doppelte Namen vermeiden: „Datei.png“, „Datei (2).png“ …

        let name = String(file.name);
        let counter = 1;

        while (used.has(name.toLowerCase())) {

            counter++;

            const dot = file.name.lastIndexOf(".");

            name = dot > 0
                ? `${file.name.slice(0, dot)} (${counter})${file.name.slice(dot)}`
                : `${file.name} (${counter})`;
        }

        used.add(name.toLowerCase());

        const nameBytes = encoder.encode(name);

        const data = typeof file.data === "string"
            ? encoder.encode(file.data)
            : file.data;

        const crc = crc32(data);

        // Lokaler Dateikopf

        const local = new DataView(new ArrayBuffer(30));

        local.setUint32(0, 0x04034B50, true);
        local.setUint16(4, 20, true);
        local.setUint16(6, 0x0800, true);          // Dateinamen sind UTF-8
        local.setUint16(8, 0, true);               // ohne Kompression
        local.setUint16(10, time, true);
        local.setUint16(12, day, true);
        local.setUint32(14, crc, true);
        local.setUint32(18, data.length, true);
        local.setUint32(22, data.length, true);
        local.setUint16(26, nameBytes.length, true);
        local.setUint16(28, 0, true);

        parts.push(local.buffer, nameBytes, data);

        // Eintrag im Verzeichnis

        const entry = new DataView(new ArrayBuffer(46));

        entry.setUint32(0, 0x02014B50, true);
        entry.setUint16(4, 20, true);
        entry.setUint16(6, 20, true);
        entry.setUint16(8, 0x0800, true);
        entry.setUint16(10, 0, true);
        entry.setUint16(12, time, true);
        entry.setUint16(14, day, true);
        entry.setUint32(16, crc, true);
        entry.setUint32(20, data.length, true);
        entry.setUint32(24, data.length, true);
        entry.setUint16(28, nameBytes.length, true);
        entry.setUint32(42, offset, true);

        central.push(entry.buffer, nameBytes);

        offset += 30 + nameBytes.length + data.length;
    });

    const centralSize = central.reduce((sum, part) => sum + part.byteLength, 0);

    const end = new DataView(new ArrayBuffer(22));

    end.setUint32(0, 0x06054B50, true);
    end.setUint16(8, used.size, true);
    end.setUint16(10, used.size, true);
    end.setUint32(12, centralSize, true);
    end.setUint32(16, offset, true);

    return new Blob([...parts, ...central, end.buffer], { type: "application/zip" });
}
