import React from 'react';
import Section from '@/components/Section';
import Reveal from '@/components/Reveal';
import ContentImage from '@/components/ContentImage';

// Renders nothing until there are real jobs to show. An empty gallery, or one
// padded with stock photos, would cost a contractor more trust than it earns.
function Projects({ header, intro, projects }: ProjectsProps) {
    if (projects.length === 0) {
        return null;
    }

    return (
        <Section id='projects' header={header} intro={intro}>
            <Reveal>
                <ul className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
                    {projects.map(({ name, location, description, image, imageAlt }) => {
                        return (
                            <li key={`${name}-${location}`} className='card overflow-hidden'>
                                <ContentImage
                                    src={image}
                                    alt={imageAlt}
                                    width={800}
                                    height={600}
                                    sizes='(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw'
                                    className='aspect-[4/3] w-full object-cover'
                                />
                                <div className='p-5'>
                                    <h3 className='text-xl font-bold'>{name}</h3>
                                    <p className='mt-0.5 text-[15px] text-muted'>{location}</p>
                                    <p className='mt-2 leading-relaxed'>{description}</p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </Reveal>
        </Section>
    );
}

export default Projects;
