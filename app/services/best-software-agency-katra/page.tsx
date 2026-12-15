import LocationServicePage from '@/components/LocationServicePage';

export default function KatraPage() {
  return <LocationServicePage content={{
    city: 'Katra',
    region: 'Jammu & Kashmir',
    intro: 'SniperCoders helps Katra businesses communicate clearly with people planning a visit and with customers in the local community. We have completed social media marketing and website development projects for clients in Katra, collaborating remotely.',
    localContextTitle: 'Make trip planning and local enquiries easier',
    localContext: 'Visitors may compare stays, transport, dining and other services before they arrive. Useful business pages should state what is available, explain how to enquire or book, and remain straightforward to use on a phone.',
    planningPoints: [
      'Keep service details, location information and contact options easy to scan.',
      'Use video and social posts to show the experience or service accurately.',
      'Give booking and enquiry traffic a clear destination on your website.',
    ],
    localServiceFocus: 'For hospitality, travel, transport and other Katra businesses, we can plan booking-oriented website journeys, social media content, short-form video, campaign creative and paid advertising. Local SEO and Google Business Profile optimisation can help keep business information clear across search and maps.',
    relatedAreas: ['Katra town', 'Ban Ganga Road', 'Reasi', 'Jammu', 'Udhampur'],
  }} />;
}
