export interface SlideData {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  ctaText?: string;
  ctaLink?: string;
}

export const slideshowData: SlideData[] = [
  {
    id: "disaster-response-2024",
    title: "Rapid Response to Typhoon Kristine",
    description: "DROMIC-IS coordinated the evacuation of over 15,000 families across Luzon, ensuring swift deployment of relief goods and emergency response teams to affected areas.",
    imageUrl: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Emergency%20response%20teams%20coordinating%20disaster%20relief%20operations%20during%20typhoon%2C%20professional%20government%20workers%20in%20safety%20gear%2C%20modern%20command%20center%2C%20Philippines%20setting%2C%20heroic%20and%20professional%20atmosphere&image_size=landscape_16_9",
    ctaText: "View Full Report",
    ctaLink: "/dashboard/reports/typhoon-kristine-2024"
  },
  {
    id: "system-capabilities",
    title: "Advanced Monitoring & Analytics",
    description: "Real-time tracking of incidents, evacuation centers, and assistance distribution across all regions. Our integrated system provides comprehensive oversight for effective disaster management.",
    imageUrl: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Modern%20disaster%20management%20control%20room%20with%20multiple%20screens%20showing%20maps%20and%20data%20analytics%2C%20professional%20operators%20monitoring%20systems%2C%20high-tech%20environment%2C%20Philippines%20government%20facility&image_size=landscape_16_9",
    ctaText: "Explore Dashboard",
    ctaLink: "/dashboard"
  },
  {
    id: "regional-success",
    title: "Regional Coordination Excellence",
    description: "Successful coordination between LGUs, Field Officers, and Central Office resulted in 98% accuracy in disaster reporting and 40% faster response times across all regions.",
    imageUrl: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Government%20officials%20and%20emergency%20responders%20working%20together%20in%20coordination%20meeting%2C%20maps%20and%20charts%20on%20walls%2C%20professional%20collaboration%2C%20Philippines%20government%20setting&image_size=landscape_16_9",
    ctaText: "Learn More",
    ctaLink: "/about/success-stories"
  },
  {
    id: "community-impact",
    title: "Empowering Communities",
    description: "Over 2.5 million Filipinos have benefited from our streamlined assistance distribution system, with transparent tracking and efficient resource allocation nationwide.",
    imageUrl: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Filipino%20families%20receiving%20relief%20goods%20from%20government%20workers%2C%20organized%20distribution%20center%2C%20hope%20and%20community%20spirit%2C%20professional%20humanitarian%20aid%20operation&image_size=landscape_16_9",
    ctaText: "View Impact",
    ctaLink: "/reports/community-impact"
  }
];

export const getSlideById = (id: string): SlideData | undefined => {
  return slideshowData.find(slide => slide.id === id);
};

export const getActiveSlides = (): SlideData[] => {
  return slideshowData; // In the future, this could filter by active status
};