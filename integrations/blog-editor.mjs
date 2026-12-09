import { randomBytes, timingSafeEqual } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../src/content/blog/', import.meta.url);
const endpoint = '/__editor/blog';

async function sourceFile(language, slug) {
  for (const extension of ['md', 'mdx']) {
    const path = new URL(`${language}/${slug}.${extension}`, root);
    try { return { path, text: await readFile(path, 'utf8') }; }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  return null;
}

function frontmatter(text) {
  const match = /^(\uFEFF?---\r?\n)([\s\S]*?)(^---[ \t]*\r?$)/m.exec(text);
  if (!match || match.index !== 0) throw new Error('Missing Markdown frontmatter.');
  return match;
}

export default function blogEditor() {
  return {
    name: 'local-blog-editor',
    hooks: {
      'astro:server:setup': ({ server }) => {
        const token = randomBytes(32).toString('hex');
        // This middleware is registered only on Astro's development server.
        let queue = Promise.resolve();
        server.middlewares.use(endpoint, (req, res) => {
          const run = async () => {
            const send = (status, data) => {
              res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
              res.end(JSON.stringify(data));
            };
            try {
              const host = req.headers.host ?? '';
              if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)) return send(403, { error: 'Local editor only.' });
              const origin = `http://${host}`;
              if (req.headers.origin && req.headers.origin !== origin) return send(403, { error: 'Invalid origin.' });
              if (req.headers['sec-fetch-site'] === 'cross-site') return send(403, { error: 'Invalid origin.' });
              const url = new URL(req.url ?? '/', origin);
              if (req.method !== 'GET' && req.method !== 'POST') return send(405, { error: 'Method not allowed.' });
              let data = {};
              if (req.method === 'POST') {
                const supplied = Buffer.from(String(req.headers['x-editor-token'] ?? ''));
                const expected = Buffer.from(token);
                if (req.headers.origin !== origin || supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return send(403, { error: 'Invalid editor session. Reload and retry.' });
                let body = '';
                for await (const chunk of req) {
                  body += chunk;
                  if (body.length > 4096) return send(413, { error: 'Request too large.' });
                }
                data = JSON.parse(body);
              }
              const slug = req.method === 'GET' ? url.searchParams.get('slug') : data.slug;
              if (typeof slug !== 'string' || !/^[a-z0-9][a-z0-9_-]*$/.test(slug)) return send(400, { error: 'Invalid post.' });
              const files = { en: await sourceFile('en', slug), bg: await sourceFile('bg', slug) };
              if (req.method === 'POST') {
                if (!['en', 'bg', 'both'].includes(data.language) || typeof data.draft !== 'boolean') return send(400, { error: 'Invalid publication status.' });
                const languages = data.language === 'both' ? ['en', 'bg'] : [data.language];
                if (languages.some(lang => !files[lang])) return send(404, { error: 'The selected language file does not exist.' });
                // Prepare every change before writing. Preserve all other Markdown bytes.
                const changes = languages.map(lang => {
                  const file = files[lang];
                  const match = frontmatter(file.text);
                  const newline = file.text.includes('\r\n') ? '\r\n' : '\n';
                  const value = `draft: ${data.draft}`;
                  const header = /^draft:[^\r\n]*$/m.test(match[2])
                    ? match[2].replace(/^draft:[^\r\n]*$/m, value)
                    : match[2] + value + newline;
                  return { ...file, text: file.text.replace(match[0], match[1] + header + match[3]) };
                });
                for (const change of changes) await writeFile(change.path, change.text, 'utf8');
              }
              const states = {};
              for (const lang of ['en', 'bg']) {
                const file = await sourceFile(lang, slug);
                states[lang] = file ? { draft: /^draft:\s*true\s*$/m.test(frontmatter(file.text)[2]) } : null;
              }
              return send(200, { token, states });
            } catch (error) {
              console.error('[local-blog-editor]', error);
              return send(400, { error: 'Could not update the Markdown file. Check the development server log.' });
            }
          };
          queue = queue.then(run, run);
        });
      },
    },
  };
}
