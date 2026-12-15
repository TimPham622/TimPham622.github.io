import { readFileSync } from 'node:fs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const mediaDir = fileURLToPath(new URL('../../dsa/media/', import.meta.url));
const manifest = JSON.parse(readFileSync(path.join(mediaDir, 'manifest.json'), 'utf8'));

const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[ch],
  );

function getPhoto(id) {
  if (!Object.hasOwn(manifest, id)) throw new Error('Unknown Commons photograph: ' + id);
  const photo = manifest[id];
  if (
    !/^[a-z0-9-]+\.(?:jpg|png)$/.test(photo.filename) ||
    !/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\//.test(photo.url) ||
    !/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(photo.source) ||
    !/^[a-f0-9]{40}$/.test(photo.sha1) ||
    !photo.creator ||
    !photo.license ||
    !photo.alt ||
    (photo.kind !== undefined && !['photo', 'screenshot'].includes(photo.kind)) ||
    (photo.filename.endsWith('.png') && photo.kind !== 'screenshot') ||
    !/^https:\/\//.test(photo.licenseUrl) ||
    !Number.isInteger(photo.width) ||
    photo.width < 1 ||
    !Number.isInteger(photo.height) ||
    photo.height < 1
  ) {
    throw new Error('Invalid Commons manifest entry: ' + id);
  }
  return photo;
}

export function contextMarkup(spec, photos, prefix) {
  if (
    !spec ||
    typeof spec.title !== 'string' ||
    !spec.title.trim() ||
    !Array.isArray(spec.paragraphs) ||
    !spec.paragraphs.length ||
    spec.paragraphs.some((p) => typeof p !== 'string' || !p.trim())
  ) {
    throw new Error('Context blocks require a title and a nonempty paragraphs array');
  }
  let figure = '';
  if (spec.image !== undefined) {
    if (
      typeof spec.image !== 'string' ||
      typeof spec.caption !== 'string' ||
      !spec.caption.trim()
    ) {
      throw new Error('Context photographs require a manifest ID and an original caption');
    }
    const photo = getPhoto(spec.image);
    photos.add(spec.image);
    const src = prefix + 'assets/photos/' + photo.filename;
    figure =
      '<figure class="context-thumb"><a href="' +
      escape(src) +
      '"><img src="' +
      escape(src) +
      '" alt="' +
      escape(photo.alt) +
      '" width="' +
      photo.width +
      '" height="' +
      photo.height +
      '" loading="lazy" decoding="async"></a>' +
      '<figcaption>' +
      escape(spec.caption) +
      '<small class="photo-credit">' +
      (photo.kind === 'screenshot' ? 'Screenshot: ' : 'Photo: ') +
      escape(photo.creator) +
      ' · <a href="' +
      escape(photo.source) +
      '">Wikimedia Commons</a> · <a href="' +
      escape(photo.licenseUrl) +
      '">' +
      escape(photo.license) +
      '</a> · Original file, unmodified.</small></figcaption></figure>';
  } else if (spec.caption !== undefined) {
    throw new Error('Caption requires a photograph');
  }
  let reference = '';
  if (spec.reference !== undefined) {
    const { label, url } = spec.reference;
    if (typeof label !== 'string' || typeof url !== 'string' || !/^https:\/\/[^\s]+$/.test(url)) {
      throw new Error('Context reference must be a labelled HTTPS link');
    }
    reference =
      '<p class="context-reference"><a href="' + escape(url) + '">' + escape(label) + '</a></p>';
  }
  return (
    '<aside class="context-box" aria-label="' +
    escape(spec.title) +
    '">' +
    figure +
    '<p class="context-title">' +
    escape(spec.title) +
    '</p>' +
    spec.paragraphs.map((p) => '<p>' + escape(p) + '</p>').join('') +
    reference +
    '</aside>'
  );
}

export function verifyPhoto(bytes, photo) {
  const png = photo.filename.endsWith('.png');
  const validFormat = png
    ? bytes.length >= 24 &&
      bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) &&
      bytes.subarray(12, 16).toString('ascii') === 'IHDR' &&
      bytes.readUInt32BE(16) === photo.width &&
      bytes.readUInt32BE(20) === photo.height
    : photo.filename.endsWith('.jpg') &&
      bytes.length >= 4 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8;
  if (!validFormat || createHash('sha1').update(bytes).digest('hex') !== photo.sha1) {
    throw new Error('Commons image failed format/checksum verification: ' + photo.filename);
  }
}

export async function publishPhotos(
  ids,
  outputDirectory,
  { cacheDirectory = mediaDir, fetchPhoto = fetch } = {},
) {
  if (!ids.size) return;
  await mkdir(outputDirectory, { recursive: true });
  await mkdir(cacheDirectory, { recursive: true });
  for (const id of ids) {
    const photo = getPhoto(id);
    const cached = path.join(cacheDirectory, photo.filename);
    let bytes;
    try {
      bytes = await readFile(cached);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      let failure;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const response = await fetchPhoto(photo.url, {
            headers: {
              'User-Agent':
                'DSAGuide/1.0 (https://github.com/TimPham622/TimPham622.github.io; educational image archive)',
            },
            signal: AbortSignal.timeout(30000),
            redirect: 'error',
          });
          if (!response.ok) throw new Error('HTTP ' + response.status);
          bytes = Buffer.from(await response.arrayBuffer());
          verifyPhoto(bytes, photo);
          failure = null;
          break;
        } catch (error) {
          failure = error;
          if (attempt < 2)
            await new Promise((resolve) => setTimeout(resolve, 1500 * (attempt + 1)));
        }
      }
      if (failure)
        throw new Error('Unable to download verified Commons image ' + id + ': ' + failure.message);
      await writeFile(cached, bytes);
    }
    verifyPhoto(bytes, photo);
    await writeFile(path.join(outputDirectory, photo.filename), bytes);
  }
}
