export type CollegeListItem = {
  id: string;
  slug: string;
  name: string;
  location: string;
  city: string;
  state: string;
  type: string;
  fees: number;
  rating: number;
  ranking: number;
  image: string;
  avgPackage: number;
  highestPackage: number;
  isSaved?: boolean;
};

export type CollegeDetail = CollegeListItem & {
  overview: string;
  establishedYear: number;
  website: string;
  courses: {
    id: string;
    name: string;
    duration: string;
    fees: number;
    eligibility: string;
  }[];
  placementStat: {
    avgPackage: number;
    highestPackage: number;
    placementPercentage: number;
  } | null;
  reviews: {
    id: string;
    rating: number;
    reviewText: string;
    studentName: string;
  }[];
};

export type PaginatedColleges = {
  colleges: CollegeListItem[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  filters: {
    cities: string[];
    states: string[];
    types: string[];
  };
};
