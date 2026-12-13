const llmsTxt = `# SniperCoders

SniperCoders is a digital growth and technology agency based in Bangalore, India. It helps brands with social media management, short-form video editing, advertising creative, and technology services including web, mobile, and software development.

## Main Website

- [Homepage](https://www.snipercoders.in/): Official website for SniperCoders.

## About SniperCoders

- [About SniperCoders](https://www.snipercoders.in/about): Learn about the agency and its services.

## Services

- [Services](https://www.snipercoders.in/services): Browse SniperCoders' creative and technology services.
- [Digital Marketing](https://www.snipercoders.in/services/digital-marketing): Explore digital marketing and advertising creative services.
- [Web Development](https://www.snipercoders.in/services/web-development): Website design and development services.
- [Mobile Development](https://www.snipercoders.in/services/mobile-development): Mobile application development services.
- [App Development](https://www.snipercoders.in/services/app-development): App development services and product support.
- [Custom Software Development](https://www.snipercoders.in/services/custom-software-development): Custom software and API development services.
- [IT Consulting](https://www.snipercoders.in/services/it-consulting): Technology planning and IT consulting.
- [Social Media Marketing in Bangalore](https://www.snipercoders.in/social-media-marketing-agency-bangalore): Social media marketing services for Bangalore businesses.
- [Service Locations](https://www.snipercoders.in/services/locations): Locations served by SniperCoders.

## Pricing

- [Video Editing Pricing](https://www.snipercoders.in/pricing/video-editing): Video editing packages.
- [Social Media Marketing Pricing](https://www.snipercoders.in/pricing/social-media-marketing): Social media marketing packages.
- [Web Development Pricing](https://www.snipercoders.in/pricing/web-development): Website development packages.

## Portfolio and Showcase

- [Creative Work Showcase](https://www.snipercoders.in/showcase): Browse selected creative and digital work.
- [Website Showcase](https://www.snipercoders.in/showcase/websites): View selected website projects.
- [Video Editing Showcase](https://www.snipercoders.in/showcase/video-editing): View video editing work.

## Blog and Resources

- [Blog](https://www.snipercoders.in/blog): Read published articles from SniperCoders.
- [FAQs](https://www.snipercoders.in/faqs): Answers to common questions about services and projects.
- [Social Media Guides](https://www.snipercoders.in/bangalore/guides): Browse social media marketing guides for Bangalore businesses.

## Contact

- [Contact SniperCoders](https://www.snipercoders.in/contact): Discuss a project or request a quote.
`;

export function GET() {
  return new Response(llmsTxt, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
