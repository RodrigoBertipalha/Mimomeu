// Lê a página de um produto e devolve nome, preço e foto para preencher o formulário.
// Só atende usuários logados e só faz a leitura quando a pessoa cola um link.

declare const process: { env: Record<string, string | undefined> }
declare const Buffer: {
  from(data: ArrayBuffer): { toString(encoding: 'base64'): string }
}

type Product = { name: string; price: number; imageUrl: string }

const USER_AGENT =
  'Mozilla/5.0 (compatible; MimoMeuBot/1.0; +https://mimomeu.vercel.app)'
const MAX_REDIRECTS = 5
const MAX_PAGE_BYTES = 4 * 1024 * 1024
// A resposta de uma função da Vercel vai até 4,5 MB, e base64 aumenta a foto em um terço.
const MAX_IMAGE_BYTES = 3 * 1024 * 1024
const MAX_NAME_LENGTH = 80

function firstEnv(...names: string[]) {
  return names.map((name) => process.env[name]?.trim()).find(Boolean) ?? ''
}

async function isLoggedIn(request: Request) {
  const authorization = request.headers.get('authorization') ?? ''
  // Mesmos nomes aceitos pelo vite.config.js.
  const url = firstEnv(
    'VITE_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_URL',
    'SUPABASE_URL'
  )
  const key = firstEnv(
    'VITE_SUPABASE_ANON_KEY',
    'VITE_SUPABASE_PUBLISHABLE_KEY',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    'SUPABASE_ANON_KEY',
    'SUPABASE_PUBLISHABLE_KEY'
  )
  if (!authorization.startsWith('Bearer ') || !url || !key) return false

  try {
    const response = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: key, Authorization: authorization },
      signal: AbortSignal.timeout(4000),
    })
    return response.ok
  } catch {
    return false
  }
}

/** Só endereços públicos: sem IP direto, porta fora do padrão ou nome de rede interna. */
export function parsePublicUrl(value: string, base?: string) {
  try {
    const url = new URL(value, base)
    const host = url.hostname.replace(/\.$/, '')
    const isPublic =
      /^https?:$/.test(url.protocol) &&
      !url.port &&
      !url.username &&
      !url.password &&
      // Exige um domínio com letras no final, o que exclui IPv4, IPv6 e "localhost".
      /\.[a-z][a-z0-9-]*$/i.test(host) &&
      !/\.(local|localhost|internal|lan|home|test|invalid)$/i.test(host)
    return isPublic ? url : null
  } catch {
    return null
  }
}

// As regras da Amazon proíbem extrair dados das páginas; dela só aproveitamos o próprio link.
function isAmazon(url: URL) {
  return /(^|\.)amazon\.[a-z.]+$/i.test(url.hostname)
}

/** Segue os redirecionamentos um a um, conferindo cada endereço. */
async function openPublicUrl(start: URL, accept: string, signal: AbortSignal) {
  const visited = [start]

  for (let step = 0; step <= MAX_REDIRECTS; step += 1) {
    const url = visited[visited.length - 1]
    if (isAmazon(url)) return { visited, response: null }

    const response = await fetch(url, {
      redirect: 'manual',
      headers: {
        'User-Agent': USER_AGENT,
        Accept: accept,
        'Accept-Language': 'pt-BR,pt;q=0.9',
      },
      signal,
    })
    const location = response.headers.get('location')
    if (response.status < 300 || response.status >= 400 || !location) {
      return { visited, response: response.ok ? response : null }
    }

    await response.body?.cancel()
    const next = parsePublicUrl(location, url.href)
    if (!next) return { visited, response: null }
    visited.push(next)
  }

  return { visited, response: null }
}

/** Lê até o limite. Com `partial`, devolve o começo em vez de recusar o que passa dele. */
async function readBytes(response: Response, limit: number, partial: boolean) {
  const reader = response.body?.getReader()
  if (!reader) return null
  const chunks: Uint8Array[] = []
  let size = 0

  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    size += value.length
    if (size > limit) {
      await reader.cancel()
      if (!partial) return null
      break
    }
  }

  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.length
  }
  return bytes
}

function decodeHtml(bytes: Uint8Array, contentType: string) {
  const charset = /charset=["']?([\w-]+)/i.exec(contentType)?.[1] ?? 'utf-8'
  try {
    return new TextDecoder(charset).decode(bytes)
  } catch {
    return new TextDecoder().decode(bytes)
  }
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  aacute: 'á',
  acirc: 'â',
  atilde: 'ã',
  agrave: 'à',
  ccedil: 'ç',
  eacute: 'é',
  ecirc: 'ê',
  iacute: 'í',
  oacute: 'ó',
  ocirc: 'ô',
  otilde: 'õ',
  uacute: 'ú',
}

function decodeEntities(value: string) {
  return value.replace(/&(#x?[\da-f]+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] !== '#') {
      const char = ENTITIES[code.toLowerCase()]
      if (!char) return match
      return /^[A-Z]/.test(code) ? char.toUpperCase() : char
    }
    const point = /^#x/i.test(code)
      ? Number.parseInt(code.slice(2), 16)
      : Number.parseInt(code.slice(1), 10)
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : match
  })
}

function cleanName(value: string) {
  const name = decodeEntities(value).replace(/\s+/g, ' ').trim()
  const readable =
    name === name.toUpperCase() && /[A-Z]{4}/.test(name)
      ? name[0] + name.slice(1).toLowerCase()
      : name
  if (readable.length <= MAX_NAME_LENGTH) return readable
  const cut = readable.slice(0, MAX_NAME_LENGTH)
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), 50)).trim()
}

export function toPrice(value: unknown) {
  if (typeof value === 'number') return value > 0 ? value : 0
  if (typeof value !== 'string') return 0
  let text = value.replace(/[^\d.,]/g, '')
  // "1.299,90" e "1.299" usam ponto de milhar; "1299.90" e "1,299.90" usam ponto decimal.
  if (text.lastIndexOf(',') > text.lastIndexOf('.')) {
    text = text.replace(/\./g, '').replace(',', '.')
  } else if (/^\d{1,3}(\.\d{3})+$/.test(text)) {
    text = text.replace(/\./g, '')
  } else {
    text = text.replace(/,/g, '')
  }
  const price = Number.parseFloat(text)
  return Number.isFinite(price) && price > 0 ? price : 0
}

type JsonObject = Record<string, unknown>

function toList(value: unknown): unknown[] {
  return Array.isArray(value) ? value : value ? [value] : []
}

function toObjects(value: unknown) {
  return toList(value).filter(
    (item): item is JsonObject => typeof item === 'object' && item !== null
  )
}

function findProduct(value: unknown): JsonObject | null {
  for (const item of toObjects(value)) {
    const isProduct = toList(item['@type']).some((type) =>
      /(^|\/)Product(Group)?$/.test(String(type))
    )
    if (isProduct) return item
    const nested = findProduct(item['@graph']) ?? findProduct(item.mainEntity)
    if (nested) return nested
  }
  return null
}

function getOfferPrice(product: JsonObject): number {
  for (const offer of toObjects(product.offers)) {
    const currency = offer.priceCurrency
    if (currency && currency !== 'BRL') continue
    const price =
      toPrice(offer.price) || toPrice(offer.lowPrice) || getOfferPrice(offer)
    if (price) return price
  }
  for (const variant of toObjects(product.hasVariant)) {
    const price = getOfferPrice(variant)
    if (price) return price
  }
  return 0
}

function getJsonLdProduct(html: string): Product | null {
  const scripts = html.matchAll(
    /<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi
  )
  for (const [, content] of scripts) {
    let data: unknown
    try {
      // Algumas lojas deixam quebras de linha cruas dentro dos textos.
      data = JSON.parse(
        [...content].map((char) => (char < ' ' ? ' ' : char)).join('')
      )
    } catch {
      continue
    }
    const product = findProduct(data)
    if (!product) continue
    const image = toList(product.image)[0] as
      | string
      | { url?: unknown; contentUrl?: unknown }
      | undefined
    return {
      name: typeof product.name === 'string' ? product.name : '',
      price: getOfferPrice(product),
      imageUrl: String(
        (typeof image === 'object' ? image.url ?? image.contentUrl : image) ?? ''
      ),
    }
  }
  return null
}

function getMeta(html: string, ...names: string[]) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? []
  for (const name of names) {
    for (const tag of tags) {
      const key = /\b(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]
      if (key?.toLowerCase() !== name) continue
      const content = /\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag)
      const value = (content?.[1] ?? content?.[2] ?? '').trim()
      if (value) return decodeEntities(value)
    }
  }
  return ''
}

export function readProduct(html: string): Product {
  const product = getJsonLdProduct(html)
  const currency = getMeta(html, 'product:price:currency', 'og:price:currency')
  // "Sofá Cinza | Nome da loja" → "Sofá Cinza"
  const title = getMeta(html, 'og:title').replace(/\s+\|\s+[^|]*$/, '')

  return {
    name: cleanName(product?.name || title),
    price:
      product?.price ||
      (currency && currency !== 'BRL'
        ? 0
        : toPrice(getMeta(html, 'product:price:amount', 'og:price:amount'))),
    imageUrl:
      decodeEntities(product?.imageUrl ?? '') || getMeta(html, 'og:image'),
  }
}

/** "Carrinho | Americanas" em americanas.com.br → "Carrinho" */
export function removeStoreName(name: string, url: URL) {
  const [, product, suffix] = /^(.+?)\s+[|–-]\s+([^|–-]+)$/.exec(name) ?? []
  const store = suffix
    ?.normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
  return store && url.hostname.replace(/[^a-z0-9]/g, '').includes(store)
    ? product
    : name
}

/** Verificação, erro e listas: páginas para onde algumas lojas desviam o link do produto. */
function isUselessPage(url: URL) {
  return (
    url.pathname === '/' ||
    /account-verification|captcha|error_page|\/login\b|^\/social\/[^/]+\/lists/i.test(
      url.pathname
    )
  )
}

/** Muitas lojas escrevem o nome no link: ".../jogo-de-panelas-5-pecas/p/MLB123". */
export function getNameFromUrl(url: URL) {
  if (isUselessPage(url)) return ''
  const parts = url.pathname.split('/').map((part) => {
    try {
      return decodeURIComponent(part)
    } catch {
      return part
    }
  })
  const slug = parts
    // "ref=cm_sw_r_apan" e afins são rastreio, não nome.
    .filter((part) => !part.includes('='))
    .map((part) =>
      part
        .replace(/\.html?$/i, '')
        .replace(/^MLB-?\d+-/i, '')
        .replace(/-i\.\d+\.\d+$/, '')
        .replace(/[-_](_JM|JM|p-\d+|\d{6,})$/i, '')
        .replace(/[-_+\s]+/g, ' ')
        .trim()
    )
    .filter((part) => (part.match(/[a-zà-ú]{2,}/gi) ?? []).length >= 2)
    .sort((a, b) => b.length - a.length)[0]

  return slug ? cleanName(slug[0].toUpperCase() + slug.slice(1)) : ''
}

/** O Mercado Livre anuncia a miniatura; o final "-O" é a mesma foto em tamanho normal. */
function getLargeImageUrl(url: string) {
  return /mlstatic\.com\//.test(url)
    ? url.replace(/-[A-Z]{1,2}\.(webp|jpg)$/, '-O.$1')
    : url
}

async function loadImage(url: URL) {
  try {
    const { response } = await openPublicUrl(
      url,
      'image/webp,image/jpeg,image/png',
      AbortSignal.timeout(4000)
    )
    const type = response?.headers.get('content-type')?.split(';')[0] ?? ''
    if (!response || !/^image\/(jpeg|png|webp|avif)$/.test(type)) return ''
    const bytes = await readBytes(response, MAX_IMAGE_BYTES, false)
    return bytes
      ? `data:${type};base64,${Buffer.from(bytes.buffer).toString('base64')}`
      : ''
  } catch {
    return ''
  }
}

export async function loadPreview(start: URL) {
  let visited = [start]
  let product: Product = { name: '', price: 0, imageUrl: '' }

  try {
    const result = await openPublicUrl(
      start,
      'text/html',
      AbortSignal.timeout(7000)
    )
    visited = result.visited
    const type = result.response?.headers.get('content-type') ?? ''
    if (
      result.response &&
      type.includes('html') &&
      !isUselessPage(visited[visited.length - 1])
    ) {
      const bytes = await readBytes(result.response, MAX_PAGE_BYTES, true)
      if (bytes) product = readProduct(decodeHtml(bytes, type))
    }
  } catch {
    // Loja fora do ar, lenta ou que recusa leitura: resta o nome que está no link.
  }

  const pageUrl = visited[visited.length - 1]
  const imageUrl = product.imageUrl
    ? parsePublicUrl(getLargeImageUrl(product.imageUrl), pageUrl.href)
    : null
  return {
    name:
      removeStoreName(product.name, pageUrl) ||
      visited.map(getNameFromUrl).find(Boolean) ||
      '',
    // Nome tirado do link costuma vir sem acentos e, na Amazon, sem algumas palavras.
    isNameFromLink: !product.name,
    price: product.price,
    image: imageUrl ? await loadImage(imageUrl) : '',
    // Se a loja recusar o servidor, o navegador ainda pode tentar baixar a foto.
    imageUrl: imageUrl?.href ?? '',
  }
}

function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })
}

export async function POST(request: Request) {
  if (!(await isLoggedIn(request))) return json({ error: 'unauthorized' }, 401)

  const body = (await request.json().catch(() => null)) as {
    url?: unknown
  } | null
  const value = typeof body?.url === 'string' ? body.url.trim() : ''
  const url = value.length <= 2000 ? parsePublicUrl(value) : null
  if (!url) return json({ error: 'invalid_url' }, 400)

  return json(await loadPreview(url))
}
