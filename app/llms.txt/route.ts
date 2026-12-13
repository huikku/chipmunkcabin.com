import { collection, formatCardPrice } from '@/lib/catalog'

export const dynamic = 'force-static'

const SITE_URL = 'https://chipmunk-cabin.com'

export function GET() {
  const productLines = collection.products.map((p) => {
    const price = formatCardPrice(p)
    const sizes = p.sizes.join(', ')
    return [
      `- [${p.name}](${SITE_URL}/shop/${p.slug}/) — ${price} USD | Category: ${p.category} | Color: ${p.color.name} | Sizes: ${sizes}`,
      `  ${p.description}`,
    ].join('\n')
  })

  const castLines = collection.cast.map(
    (c) => `- **${c.name}** (${c.role}): ${c.bio}`
  )

  const body = [
    '# Chipmunk Cabin',
    '',
    '> Cozy Vermont woodland apparel, mugs, embroidered hats, patches, and stickers inspired by Maple, Nick, and the real wild chipmunks who visit our Vermont porch.',
    '',
    'Chipmunk Cabin is a Vermont-based creator brand and online shop. Every garment and mug is printed or embroidered fresh to order via Printful with zero warehouse overproduction, and proceeds help keep the porch peanut jar stocked.',
    '',
    '## Official Links & Social Channels',
    '',
    `- Storefront: ${SITE_URL}/`,
    `- About the Cabin: ${SITE_URL}/about/`,
    `- Contact: ${SITE_URL}/contact/`,
    `- Shipping & Returns: ${SITE_URL}/returns/`,
    `- Privacy Policy: ${SITE_URL}/privacy/`,
    `- Terms of Service: ${SITE_URL}/terms/`,
    `- XML Sitemap: ${SITE_URL}/sitemap.xml`,
    '- TikTok: https://www.tiktok.com/@chipmunkcabin',
    '- YouTube: https://www.youtube.com/@chipmunkcabin',
    '- Instagram: https://www.instagram.com/chipmunkcabin',
    '- Facebook: https://www.facebook.com/profile.php?id=61558145392295',
    '',
    `## Products (${collection.products.length} items)`,
    '',
    ...productLines,
    '',
    '## Meet the Vermont Porch Crew',
    '',
    ...castLines,
    '',
    '## Shipping, Fulfillment & Returns',
    '',
    '- **Fulfillment:** Made fresh to order via Printful (typically 2–5 business days production, plus 3–6 business days US shipping).',
    '- **Checkout:** Secure Stripe Checkout with live shipping rates calculated at checkout.',
    `- **Returns & Replacements:** Damaged, misprinted, or defective items are replaced at no cost. See full policy at ${SITE_URL}/returns/.`,
    '',
  ].join('\n')

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
