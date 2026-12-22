type Input = {
    site: SiteProps;
    contact: ContactProps;
    areas: AreasProps;
    services: ServicesProps;
};

// schema.org HousePainter markup, assembled from the same content the page
// renders so search engines and visitors are never told different things.
export function buildBusinessSchema({ site, contact, areas, services }: Input): string {
    const origin = site.url.replace(/\/$/, '');

    const schema = {
        '@context': 'https://schema.org',
        '@type': 'HousePainter',
        '@id': `${origin}/#business`,
        name: site.name,
        url: origin,
        description: site.description,
        image: `${origin}${site.image}`,
        address: { '@type': 'PostalAddress', addressRegion: 'HI', addressCountry: 'US' },
        ...(contact.phone ? { telephone: contact.phone } : {}),
        ...(contact.email ? { email: contact.email } : {}),
        ...(site.logo ? { logo: `${origin}${site.logo}` } : {}),
        ...(site.established ? { foundingDate: site.established } : {}),
        ...(site.license
            ? { identifier: { '@type': 'PropertyValue', name: 'Hawaiʻi contractor license', value: site.license } }
            : {}),
        areaServed: areas.regions.map(({ name }) => { return { '@type': 'Place', name: `${name}, Oʻahu, Hawaiʻi` }; }),
        makesOffer: services.services.map(({ name, text }) => {
            return { '@type': 'Offer', itemOffered: { '@type': 'Service', name, description: text } };
        }),
    };

    // Escaping "<" stops a stray "</script>" in content from closing the tag
    // early, the one injection route a JSON-LD block has.
    return JSON.stringify(schema).replace(/</g, '\\u003c');
}
