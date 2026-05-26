import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../lib/auth/password";
import { slugify } from "../lib/utils";

const prisma = new PrismaClient();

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
const courseNames = [
  "B.Tech Computer Science and Engineering",
  "B.Tech Electronics and Communication",
  "B.Tech Mechanical Engineering",
  "B.Tech Civil Engineering",
  "MBA",
  "BBA",
  "B.Sc Data Science",
  "M.Tech Artificial Intelligence"
];

const images = [
  "/images/campus-1.svg",
  "/images/campus-2.svg",
  "/images/campus-3.svg",
  "/images/campus-4.svg"
];

function pick<T>(items: T[], index: number) {
  return items[index % items.length];
}

async function main() {
  await prisma.savedComparison.deleteMany();
  await prisma.savedCollege.deleteMany();
  await prisma.review.deleteMany();
  await prisma.placementStat.deleteMany();
  await prisma.course.deleteMany();
  await prisma.college.deleteMany();
  await prisma.user.deleteMany();

  const user = await prisma.user.create({
    data: {
      name: "Demo Student",
      email: "student@campuscompass.dev",
      hashedPassword: await hashPassword("Password@123")
    }
  });

  const colleges = await Promise.all(
    names.map((name, index) => {
      const [city, state] = pick(cities, index);
      const type = pick(types, index + 1);
      const baseFees = 95000 + (index % 12) * 42000;
      const rating = Number((3.7 + (index % 13) * 0.09).toFixed(1));
      const avgPackage = Number((5.2 + (index % 15) * 0.85).toFixed(1));
      const highestPackage = Number((avgPackage + 10 + (index % 8) * 2.5).toFixed(1));

      return prisma.college.create({
        data: {
          slug: slugify(name),
          name,
          location: `${city}, ${state}`,
          city,
          state,
          type,
          fees: baseFees,
          rating: Math.min(rating, 4.9),
          ranking: index + 1,
          image: pick(images, index),
          overview: `${name} is known for strong academics, structured placements, active student communities, and practical industry exposure across undergraduate and postgraduate programs.`,
          establishedYear: 1950 + (index % 55),
          avgPackage,
          highestPackage,
          website: `https://www.${slugify(name).replaceAll("-", "")}.edu.in`,
          courses: {
            create: [0, 1, 2].map((offset) => {
              const course = pick(courseNames, index + offset);
              return {
                name: course,
                duration: course.includes("MBA") || course.includes("M.Tech") ? "2 years" : "4 years",
                fees: baseFees + offset * 28000,
                eligibility: course.includes("MBA")
                  ? "Graduation with valid entrance score"
                  : "10+2 with PCM and valid entrance score"
              };
            })
          },
          placementStat: {
            create: {
              avgPackage,
              highestPackage,
              placementPercentage: Number((78 + (index % 18) * 1.1).toFixed(1))
            }
          },
          reviews: {
            create: [
              {
                rating: Math.min(4.8, rating),
                studentName: "Aarav Mehta",
                reviewText: "The academic culture is disciplined, and placement preparation starts early enough to be useful."
              },
              {
                rating: Math.min(4.7, rating - 0.1),
                studentName: "Ananya Rao",
                reviewText: "Faculty support, peer learning, and project opportunities make the campus experience worthwhile."
              }
            ]
          }
        }
      });
    })
  );

  await prisma.savedCollege.createMany({
    data: colleges.slice(0, 3).map((college) => ({ userId: user.id, collegeId: college.id })),
    skipDuplicates: true
  });

  await prisma.savedComparison.create({
    data: {
      userId: user.id,
      selectedCollegeIds: colleges.slice(0, 3).map((college) => college.id)
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
