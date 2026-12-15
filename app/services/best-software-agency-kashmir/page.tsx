import LocationServicePage from '@/components/LocationServicePage';

export default function KashmirPage() {
  return <LocationServicePage content={{
    city: 'Kashmir',
    region: 'Jammu & Kashmir',
    intro: 'SniperCoders works remotely with Kashmir businesses on social media marketing, websites and digital experiences for audiences near and far. We have completed social media marketing and website development projects for clients in Kashmir.',
    localContextTitle: 'Help distant audiences understand what Kashmir businesses offer',
    localContext: 'Tourism, hospitality, food and craft businesses often need to communicate details that help people plan or buy from a distance. Strong photography and video, useful product or service information, and a straightforward enquiry path can make a website more useful to prospective customers.',
    planningPoints: [
      'Present products, experiences and practical details in a clear, mobile-friendly format.',
      'Build a social media rhythm around real updates, stories and available content.',
      'Make enquiry and ordering steps visible for people discovering the business remotely.',
    ],
    localServiceFocus: 'We can help with content creation and video editing, social media management, website design and development, advertising creative, and search foundations. For eligible businesses, Google Business Profile optimisation can keep local business details organised; it is separate from guaranteeing search placement.',
    relatedAreas: ['Srinagar', 'Gulmarg', 'Pahalgam', 'Sonamarg', 'Anantnag', 'Baramulla'],
  }} />;
}
