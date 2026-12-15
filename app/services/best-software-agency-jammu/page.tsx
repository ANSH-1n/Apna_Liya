import LocationServicePage from '@/components/LocationServicePage';

export default function JammuPage() {
  return <LocationServicePage content={{
    city: 'Jammu',
    region: 'Jammu & Kashmir',
    intro: 'SniperCoders supports Jammu businesses with social media marketing, website development and the creative and technology work that helps customers understand what you offer. We have completed social media marketing and website development projects for clients in Jammu, working remotely with each team.',
    localContextTitle: 'A clear digital presence for Jammu’s varied business community',
    localContext: 'Jammu businesses serve residents, visitors and customers across the wider region. A useful digital presence should explain your offer clearly, work well on mobile and make it easy for people to ask a question or take the next step.',
    planningPoints: [
      'Make key services, hours and enquiry details easy to find.',
      'Use social content to explain offers, answer common questions and show your work.',
      'Connect local search activity to a website page that matches the customer’s intent.',
    ],
    localServiceFocus: 'For tourism, retail, professional services and other local organisations, we can plan a connected mix of social content, short-form video, website improvements and digital advertising. SEO and Google Business Profile optimisation can support local discovery; visibility depends on the market, site and ongoing work.',
    relatedAreas: ['Jammu city', 'Gandhi Nagar', 'Trikuta Nagar', 'Bari Brahmana', 'Samba', 'Akhnoor'],
  }} />;
}
