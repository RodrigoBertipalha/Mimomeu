// Casos de teste da leitura de links (sem rede). Rode com:
//   node --experimental-strip-types scripts/testar-link-preview.mjs
// Com links no final, lê de verdade: ... scripts/testar-link-preview.mjs https://loja/produto
import assert from 'node:assert/strict'
import {
  getNameFromUrl,
  loadPreview,
  parsePublicUrl,
  readProduct,
  removeStoreName,
  toPrice,
} from '../api/link-preview.ts'

const names = {
  'https://www.mercadolivre.com.br/jogo-de-panelas-antiaderente-5-pecas/p/MLB18500844?pdp_filters=x':
    'Jogo de panelas antiaderente 5 pecas',
  'https://produto.mercadolivre.com.br/MLB-3436513985-cafeteira-eletrica-preta-_JM#position=1':
    'Cafeteira eletrica preta',
  'https://www.amazon.com.br/Cafeteira-El%C3%A9trica-Preta/dp/B07ABCDEFG/ref=sr_1_1?tag=x':
    'Cafeteira Elétrica Preta',
  'https://www.amazon.com.br/dp/B07ABCDEFG': '',
  'https://www.amazon.com.br/dp/B07ABCDEFG/ref=cm_sw_r_apan_dp_ABC?ref_=cm_sw': '',
  'https://shope.ee/error_page': '',
  'https://www.mercadolivre.com.br/social/loja/lists': '',
  'https://loja.com.br/livro-casa-do-terror/p': 'Livro casa do terror',
  'https://shopee.com.br/Kit-3-Toalhas-de-Banho-i.123456.789012345': 'Kit 3 Toalhas de Banho',
  'https://www.magazineluiza.com.br/liquidificador-mondial-turbo/p/237145000/ep/lqdf/':
    'Liquidificador mondial turbo',
  'https://br.shein.com/Vestido-Floral-Longo-p-12345678.html': 'Vestido Floral Longo',
  'https://loja.com.br/': '',
  'https://www.mercadolivre.com.br/gz/account-verification?go=x': '',
}
for (const [url, name] of Object.entries(names)) {
  assert.equal(getNameFromUrl(new URL(url)), name, url)
}

const americanas = new URL('https://www.americanas.com.br/carrinho/p')
assert.equal(removeStoreName('Carrinho | Americanas', americanas), 'Carrinho')
assert.equal(removeStoreName('Cafeteira - 110V', americanas), 'Cafeteira - 110V')

const blocked = [
  'http://localhost/a', 'http://127.0.0.1/a', 'http://2130706433/a', 'http://0x7f.1/a',
  'http://[::1]/a', 'http://169.254.169.254/latest', 'https://loja.com.br:8080/a',
  'https://user:senha@loja.com.br/', 'ftp://loja.com.br/', 'http://servidor/a',
  'http://banco.internal/a', 'http://localhost./a', 'texto',
]
for (const url of blocked) assert.equal(parsePublicUrl(url), null, url)
assert.equal(parsePublicUrl('/foto.jpg', 'https://loja.com.br/p')?.href, 'https://loja.com.br/foto.jpg')

const prices = [
  [19.9, 19.9], ['1299.90', 1299.9], ['1.299,90', 1299.9], ['1.299', 1299],
  ['1,299.90', 1299.9], ['R$ 59,90', 59.9], ['', 0], [null, 0], [-5, 0],
]
for (const [value, price] of prices) assert.equal(toPrice(value), price, String(value))

const ld = (data) => `<script type="application/ld+json">${JSON.stringify(data)}</script>`
assert.deepEqual(
  readProduct(
    ld({ '@type': 'Organization', name: 'Loja' }) +
      ld({ '@graph': [{ '@type': ['Product'], name: 'JOGO DE CH&Aacute;', image: [{ url: '/a.jpg' }],
        offers: { '@type': 'AggregateOffer', lowPrice: '59.90', priceCurrency: 'BRL' } }] })
  ),
  { name: 'Jogo de chá', price: 59.9, imageUrl: '/a.jpg' }
)
assert.deepEqual(
  readProduct(
    '<meta content="Sof&aacute; Cinza | Loja" property="og:title"><meta property=\'og:image\' content=\'https://x.com/a.jpg?a=1&amp;b=2\'>' +
      '<meta property="product:price:amount" content="99.90">' +
      '<script type="application/ld+json">{quebrado</script>'
  ),
  { name: 'Sofá Cinza', price: 99.9, imageUrl: 'https://x.com/a.jpg?a=1&b=2' }
)
assert.equal(
  readProduct(ld({ '@type': 'Product', name: 'Copo', offers: { price: 10, priceCurrency: 'USD' } })).price,
  0
)

console.log('Todos os casos passaram.')

for (const url of process.argv.slice(2)) {
  const started = Date.now()
  const { name, price, image, isNameFromLink } = await loadPreview(new URL(url))
  console.log(`\n${url}\n  ${Date.now() - started} ms | ${name}${isNameFromLink ? ' (do link)' : ''} | ${price} | foto: ${image.slice(5, 15)} ${Math.round(image.length / 1024)} KB`)
}
