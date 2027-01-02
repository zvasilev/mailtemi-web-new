import { access } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

// What a chat or a social network shows beside a shared link. They take a JPEG of 1200 x 630 everywhere, and no SVG.
const width = 1200;
const height = 630;

/** `image` is a path under public/. The whole picture is shown, on the colour of its own corner. */
export async function shareImage(image: string): Promise<Response> {
  let file = join(process.cwd(), 'public', image);
  if (image.endsWith('.svg')) {
    // The build machine has other fonts, so a drawing with text needs a picture made by hand.
    file = file.replace(/\.svg$/, '.share.png');
    await access(file).catch(() => { throw new Error(`${image} needs ${file} for shared links.`); });
  }
  const { data } = await sharp(file).extract({ left: 0, top: 0, width: 1, height: 1 }).flatten({ background: '#ffffff' })
    .removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const background = { r: data[0], g: data[1], b: data[2] };
  return jpeg(sharp(file).flatten({ background: '#ffffff' }).resize(width, height, { fit: 'contain', background }));
}

/** The pages without a picture of their own: three screens of the app, cut by the lower edge. */
export async function shareScreens(screens: string[]): Promise<Response> {
  const phone = { width: 300, height: 570, top: 60, gap: 50, radius: 34 };
  const left = (width - screens.length * phone.width - (screens.length - 1) * phone.gap) / 2;
  const corners = Buffer.from(`<svg width="${phone.width}" height="${phone.height}"><rect width="100%" height="${phone.height + phone.radius}" rx="${phone.radius}"/></svg>`);
  const layers = await Promise.all(screens.map(async (screen, i) => ({
    input: await sharp(join(process.cwd(), 'src/assets/screenshots', screen)).resize(phone.width, phone.height, { position: 'top' })
      .composite([{ input: corners, blend: 'dest-in' }]).png().toBuffer(),
    left: Math.round(left + i * (phone.width + phone.gap)),
    top: phone.top,
  })));
  return jpeg(sharp({ create: { width, height, channels: 3, background: '#dfe4f5' } }).composite(layers));
}

async function jpeg(picture: sharp.Sharp): Promise<Response> {
  const bytes = await picture.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/jpeg' } });
}
