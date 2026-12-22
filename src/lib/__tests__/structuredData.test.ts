import { buildBusinessSchema } from '@/lib/structuredData';
import site from '../../../content/site.example.json';
import contact from '../../../content/contact.example.json';
import areas from '../../../content/areas.example.json';
import services from '../../../content/services.example.json';

it('describes the business from page content', () => {
    const schema = JSON.parse(buildBusinessSchema({ site, contact, areas, services }));
    expect(schema).toMatchObject({ '@type': 'HousePainter', name: site.name, telephone: contact.phone });
    expect(schema.areaServed).toHaveLength(areas.regions.length);
    expect(schema.makesOffer).toHaveLength(services.services.length);
});

it('omits details that are not set and cannot close its script tag', () => {
    const raw = buildBusinessSchema({
        site: { ...site, license: '', description: '</script><script>' },
        contact: { ...contact, phone: '', email: '' }, areas, services,
    });
    expect(raw).not.toContain('</script>');
    const schema = JSON.parse(raw);
    expect(schema.telephone).toBeUndefined();
    expect(schema.email).toBeUndefined();
    expect(schema.identifier).toBeUndefined();
    expect(schema.foundingDate).toBeUndefined();
    const dated = buildBusinessSchema({ site: { ...site, established: '2026' }, contact, areas, services });
    expect(JSON.parse(dated).foundingDate).toBe('2026');
});
