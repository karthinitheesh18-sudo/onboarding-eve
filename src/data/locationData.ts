export interface CityItem {
  id: string;
  name: string;
}

export interface StateItem {
  id: string;
  name: string;
  cities: CityItem[];
}

export interface CountryItem {
  id: string;
  name: string;
  code: string;
  flag: string;
  states: StateItem[];
}

export const locationData: CountryItem[] = [
  {
    id: "us",
    name: "United States",
    code: "+1",
    flag: "🇺🇸",
    states: [
      {
        id: "us-ca",
        name: "California",
        cities: [
          { id: "us-ca-la", name: "Los Angeles" },
          { id: "us-ca-sf", name: "San Francisco" },
          { id: "us-ca-sd", name: "San Diego" },
          { id: "us-ca-sj", name: "San Jose" }
        ]
      },
      {
        id: "us-ny",
        name: "New York",
        cities: [
          { id: "us-ny-nyc", name: "New York City" },
          { id: "us-ny-buf", name: "Buffalo" },
          { id: "us-ny-roc", name: "Rochester" }
        ]
      },
      {
        id: "us-tx",
        name: "Texas",
        cities: [
          { id: "us-tx-hou", name: "Houston" },
          { id: "us-tx-aus", name: "Austin" },
          { id: "us-tx-dal", name: "Dallas" }
        ]
      },
      {
        id: "us-wa",
        name: "Washington",
        cities: [
          { id: "us-wa-sea", name: "Seattle" },
          { id: "us-wa-spo", name: "Spokane" }
        ]
      }
    ]
  },
  {
    id: "in",
    name: "India",
    code: "+91",
    flag: "🇮🇳",
    states: [
      {
        id: "in-tn",
        name: "Tamil Nadu",
        cities: [
          { id: "in-tn-chn", name: "Chennai" },
          { id: "in-tn-cbe", name: "Coimbatore" },
          { id: "in-tn-mdu", name: "Madurai" },
          { id: "in-tn-trchy", name: "Trichy" }
        ]
      },
      {
        id: "in-mh",
        name: "Maharashtra",
        cities: [
          { id: "in-mh-mum", name: "Mumbai" },
          { id: "in-mh-pne", name: "Pune" },
          { id: "in-mh-ngp", name: "Nagpur" }
        ]
      },
      {
        id: "in-ka",
        name: "Karnataka",
        cities: [
          { id: "in-ka-blr", name: "Bengaluru" },
          { id: "in-ka-mys", name: "Mysuru" },
          { id: "in-ka-mgl", name: "Mangaluru" }
        ]
      },
      {
        id: "in-dl",
        name: "Delhi",
        cities: [
          { id: "in-dl-nd", name: "New Delhi" },
          { id: "in-dl-dw", name: "Dwarka" }
        ]
      },
      {
        id: "in-tg",
        name: "Telangana",
        cities: [
          { id: "in-tg-hyd", name: "Hyderabad" },
          { id: "in-tg-wgl", name: "Warangal" }
        ]
      }
    ]
  },
  {
    id: "uk",
    name: "United Kingdom",
    code: "+44",
    flag: "🇬🇧",
    states: [
      {
        id: "uk-eng",
        name: "England",
        cities: [
          { id: "uk-eng-lon", name: "London" },
          { id: "uk-eng-mcr", name: "Manchester" },
          { id: "uk-eng-bhm", name: "Birmingham" }
        ]
      },
      {
        id: "uk-sco",
        name: "Scotland",
        cities: [
          { id: "uk-sco-edi", name: "Edinburgh" },
          { id: "uk-sco-gla", name: "Glasgow" }
        ]
      }
    ]
  },
  {
    id: "ca",
    name: "Canada",
    code: "+1",
    flag: "🇨🇦",
    states: [
      {
        id: "ca-on",
        name: "Ontario",
        cities: [
          { id: "ca-on-tor", name: "Toronto" },
          { id: "ca-on-ott", name: "Ottawa" }
        ]
      },
      {
        id: "ca-bc",
        name: "British Columbia",
        cities: [
          { id: "ca-bc-van", name: "Vancouver" },
          { id: "ca-bc-vic", name: "Victoria" }
        ]
      }
    ]
  },
  {
    id: "au",
    name: "Australia",
    code: "+61",
    flag: "🇦🇺",
    states: [
      {
        id: "au-nsw",
        name: "New South Wales",
        cities: [
          { id: "au-nsw-syd", name: "Sydney" },
          { id: "au-nsw-ncl", name: "Newcastle" }
        ]
      },
      {
        id: "au-vic",
        name: "Victoria",
        cities: [
          { id: "au-vic-mel", name: "Melbourne" },
          { id: "au-vic-gln", name: "Geelong" }
        ]
      }
    ]
  }
];
