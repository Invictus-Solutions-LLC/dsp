type Theme = 'dark' | 'light' | 'system';

type ErrorResponse = {
    message: string;
};

type CallToAction = {
    label: string;
    href: string;
    variant: 'primary' | 'secondary';
};

// Business identity and search metadata, shared by the header, footer, <head>
// and structured data so the four can never disagree.
type SiteProps = {
    name: string;
    shortName: string;
    title: string;
    description: string;
    // Absolute origin, no trailing slash.
    url: string;
    image: string;
    imageAlt: string;
    // Paths under public/. Empty strings show the placeholder mark. `logoDark`
    // is the version for dark backgrounds; empty reuses `logo`.
    logo: string;
    logoDark: string;
    // Shown in the footer and beside the contact details. Hawaiʻi requires a
    // contractor's licence number in advertising, so it is a first-class field.
    license: string;
    // Footer copyright, e.g. "2026" or "2020–2026". Empty uses the current year.
    copyrightYear: string;
    // Year the business started, e.g. "2026". Empty keeps it off the page.
    established: string;
};

type HeroProps = {
    location: string;
    headline: string;
    intro: string;
    ctas: Array<CallToAction>;
};

type PaintScheme = {
    id: string;
    name: string;
    body: string;
    bodyName: string;
    trim: string;
    trimName: string;
    door: string;
    doorName: string;
};

type PalettesProps = {
    legend: string;
    ctaLabel: string;
    note: string;
    schemes: Array<PaintScheme>;
};

type Service = {
    name: string;
    text: string;
    // Fills the paint-chip face of the card.
    color: string;
    colorName: string;
    icon: string;
};

type ServicesProps = {
    header: string;
    intro: string;
    services: Array<Service>;
};

type ClimateCondition = {
    name: string;
    effect: string;
    response: string;
};

type ClimateProps = {
    header: string;
    intro: string;
    effectLabel: string;
    responseLabel: string;
    conditions: Array<ClimateCondition>;
};

type ProcessStep = {
    title: string;
    text: string;
};

type ProcessProps = {
    header: string;
    intro: string;
    steps: Array<ProcessStep>;
};

type Project = {
    name: string;
    location: string;
    description: string;
    image: string;
    imageAlt: string;
};

// With no projects the whole section, and its nav link, stays off the page.
type ProjectsProps = {
    header: string;
    intro: string;
    projects: Array<Project>;
};

type Region = {
    name: string;
    towns: Array<string>;
};

type AreasProps = {
    header: string;
    intro: string;
    regions: Array<Region>;
};

type Question = {
    question: string;
    answer: string;
};

type FaqProps = {
    header: string;
    intro: string;
    questions: Array<Question>;
};

type ContactProps = {
    header: string;
    intro: string;
    // Empty strings leave the matching row off the page.
    phone: string;
    email: string;
    hours: string;
    linkLabel: string;
    submitLabel: string;
    successMessage: string;
    projectTypes: Array<string>;
};
