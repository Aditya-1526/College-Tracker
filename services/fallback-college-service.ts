import { slugify } from "@/lib/utils";
import type { CollegeDetail, CollegeListItem } from "@/types/college";
import type { z } from "zod";
import type { collegeQuerySchema } from "@/validators/college";

type CollegeQuery = z.infer<typeof collegeQuerySchema>;

const names = [
  "Indian Institute of Technology Delhi",
  "Indian Institute of Technology Bombay",
  "Indian Institute of Technology Madras",
  "Indian Institute of Science Bangalore",
  "National Institute of Technology Trichy",
  "Birla Institute of Technology and Science Pilani",
  "Vellore Institute of Technology",
  "SRM Institute of Science and Technology",
  "Manipal Institute of Technology",
  "Delhi Technological University",
  "Netaji Subhas University of Technology",
  "Jadavpur University",
  "College of Engineering Pune",
  "PSG College of Technology",
  "RV College of Engineering",
  "BMS College of Engineering",
  "Thapar Institute of Engineering and Technology",
  "Amrita School of Engineering",
  "Sardar Patel Institute of Technology",
  "Kalinga Institute of Industrial Technology",
  "Shiv Nadar Institution of Eminence",
  "Lovely Professional University",
  "Christ University",
  "Symbiosis Institute of Technology",
  "Jamia Millia Islamia",
  "Aligarh Muslim University",
  "Banaras Hindu University",
  "University of Hyderabad",
  "Savitribai Phule Pune University",
  "Anna University",
  "Osmania University College of Engineering",
  "Andhra University College of Engineering",
  "Nirma University",
  "DA-IICT Gandhinagar",
  "LNMIIT Jaipur",
  "Jaypee Institute of Information Technology",
  "Maharaja Sayajirao University of Baroda",
  "PES University",
  "Ramaiah Institute of Technology",
  "Chandigarh University",
  "Graphic Era Deemed University",
  "UPES Dehradun",
  "Bennett University",
  "Ashoka University",
  "Flame University",
  "O. P. Jindal Global University",
  "St. Xavier's College Mumbai",
  "Loyola College Chennai",
  "Hindu College Delhi",
  "Hansraj College Delhi",
  "Miranda House Delhi",
  "Fergusson College Pune",
  "Madras Christian College",
  "Mount Carmel College Bangalore",
  "Presidency University Kolkata",
  "Xavier Institute of Engineering",
  "Mepco Schlenk Engineering College",
  "Kumaraguru College of Technology",
  "Walchand College of Engineering",
  "Harcourt Butler Technical University"
];

const cities = [
  ["New Delhi", "Delhi"],
  ["Mumbai", "Maharashtra"],
  ["Chennai", "Tamil Nadu"],
  ["Bengaluru", "Karnataka"],
  ["Tiruchirappalli", "Tamil Nadu"],
  ["Pilani", "Rajasthan"],
  ["Vellore", "Tamil Nadu"],
  ["Manipal", "Karnataka"],
  ["Kolkata", "West Bengal"],
  ["Pune", "Maharashtra"],
  ["Coimbatore", "Tamil Nadu"],
  ["Patiala", "Punjab"],
  ["Bhubaneswar", "Odisha"],
  ["Noida", "Uttar Pradesh"],
  ["Hyderabad", "Telangana"],
  ["Ahmedabad", "Gujarat"],
  ["Jaipur", "Rajasthan"],
  ["Dehradun", "Uttarakhand"]
];

const types = ["Government", "Private", "Deemed University", "Autonomous"];
const images = [
  "/images/campus-1.svg",
  "/images/campus-2.svg",
  "/images/campus-3.svg",
  "/images/campus-4.svg"
];

function pick<T>(items: T[], index: number) {
  return items[index % items.length];
}

export const fallbackColleges: CollegeDetail[] = names.map((name, index) => {
  const [city, state] = pick(cities, index);
  const fees = 95000 + (index % 12) * 42000;
  const rating = Math.min(Number((3.7 + (index % 13) * 0.09).toFixed(1)), 4.9);
  const avgPackage = Number((5.2 + (index % 15) * 0.85).toFixed(1));
  const highestPackage = Number((avgPackage + 10 + (index % 8) * 2.5).toFixed(1));

  return {
    id: `demo-college-${index + 1}`,
    slug: slugify(name),
    name,
    location: `${city}, ${state}`,
    city,
    state,
    type: pick(types, index + 1),
    fees,
    rating,
    ranking: index + 1,
    image: pick(images, index),
    overview: `${name} is known for strong academics, structured placements, active student communities, and practical industry exposure across undergraduate and postgraduate programs.`,
    establishedYear: 1950 + (index % 55),
    avgPackage,
    highestPackage,
    website: `https://www.${slugify(name).replaceAll("-", "")}.edu.in`,
    isSaved: false,
    courses: [
      {
        id: `demo-course-${index}-1`,
        name: "B.Tech Computer Science and Engineering",
        duration: "4 years",
        fees,
        eligibility: "10+2 with PCM and valid entrance score"
      },
      {
        id: `demo-course-${index}-2`,
        name: "B.Tech Electronics and Communication",
        duration: "4 years",
        fees: fees + 25000,
        eligibility: "10+2 with PCM and valid entrance score"
      },
      {
        id: `demo-course-${index}-3`,
        name: "MBA",
        duration: "2 years",
        fees: fees + 55000,
        eligibility: "Graduation with valid entrance score"
      }
    ],
    placementStat: {
      avgPackage,
      highestPackage,
      placementPercentage: Number((78 + (index % 18) * 1.1).toFixed(1))
    },
    reviews: [
      {
        id: `demo-review-${index}-1`,
        rating,
        studentName: "Aarav Mehta",
        reviewText: "The academic culture is disciplined, and placement preparation starts early enough to be useful."
      },
      {
        id: `demo-review-${index}-2`,
        rating: Math.max(3.8, Number((rating - 0.1).toFixed(1))),
        studentName: "Ananya Rao",
        reviewText: "Faculty support, peer learning, and project opportunities make the campus experience worthwhile."
      }
    ]
  };
});

export function getFallbackFilters() {
  return {
    cities: Array.from(new Set(fallbackColleges.map((college) => college.city))).sort(),
    states: Array.from(new Set(fallbackColleges.map((college) => college.state))).sort(),
    types: Array.from(new Set(fallbackColleges.map((college) => college.type))).sort()
  };
}

export function getFallbackPaginatedColleges(query: CollegeQuery) {
  const filtered = fallbackColleges.filter((college) => {
    const matchesSearch = query.search ? college.name.toLowerCase().includes(query.search.toLowerCase()) : true;
    const matchesCity = query.city ? college.city === query.city : true;
    const matchesState = query.state ? college.state === query.state : true;
    const matchesType = query.type ? college.type === query.type : true;
    const matchesRating = query.rating ? college.rating >= query.rating : true;
    const matchesMinFees = query.minFees ? college.fees >= query.minFees : true;
    const matchesMaxFees = query.maxFees ? college.fees <= query.maxFees : true;

    return matchesSearch && matchesCity && matchesState && matchesType && matchesRating && matchesMinFees && matchesMaxFees;
  });

  const start = (query.page - 1) * query.pageSize;
  const colleges: CollegeListItem[] = filtered.slice(start, start + query.pageSize).map(({ courses, placementStat, reviews, overview, establishedYear, website, ...college }) => college);

  return {
    colleges,
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / query.pageSize))
    },
    filters: getFallbackFilters()
  };
}

export function getFallbackCollegeBySlug(slug: string) {
  return fallbackColleges.find((college) => college.slug === slug) ?? null;
}

export function getFallbackCollegesForCompare(ids: string[]) {
  return fallbackColleges
    .filter((college) => ids.includes(college.id))
    .map(({ courses, placementStat, reviews, overview, establishedYear, website, ...college }) => college);
}
