import { readBlobArrayBuffer } from "./file-bytes";

const textDecoder = new TextDecoder();

function readUint16(view: DataView, offset: number) {
  return view.getUint16(offset, true);
}

function readUint32(view: DataView, offset: number) {
  return view.getUint32(offset, true);
}

/** Reads the small subset of ZIP files used by Office Open XML documents. */
export async function readZipEntries(blob: Blob): Promise<Map<string, Uint8Array>> {
  const bytes = new Uint8Array(await readBlobArrayBuffer(blob));
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const entries = new Map<string, Uint8Array>();
  let offset = 0;

  while (offset + 30 <= bytes.byteLength) {
    const signature = readUint32(view, offset);
    if (signature !== 0x04034b50) break;

    const flags = readUint16(view, offset + 6);
    const method = readUint16(view, offset + 8);
    const compressedSize = readUint32(view, offset + 18);
    const fileNameLength = readUint16(view, offset + 26);
    const extraLength = readUint16(view, offset + 28);
    const nameStart = offset + 30;
    const dataStart = nameStart + fileNameLength + extraLength;
    const name = textDecoder.decode(bytes.subarray(nameStart, dataStart - extraLength));

    // Data descriptors are not needed for the small Office files we accept. Stop rather
    // than attempting to guess a compressed payload when the flag is present.
    if (flags & 0x08) break;
    if (dataStart + compressedSize > bytes.byteLength) break;

    const compressed = bytes.slice(dataStart, dataStart + compressedSize);
    let content: Uint8Array;
    if (method === 0) {
      content = compressed;
    } else if (method === 8) {
      const stream = new Blob([compressed.buffer]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      content = new Uint8Array(await new Response(stream).arrayBuffer());
    } else {
      offset = dataStart + compressedSize;
      continue;
    }

    entries.set(name, content);
    offset = dataStart + compressedSize;
  }

  return entries;
}

export async function readZipText(blob: Blob, fileName: string): Promise<string | null> {
  const entries = await readZipEntries(blob);
  const bytes = entries.get(fileName);
  return bytes ? textDecoder.decode(bytes) : null;
}
