import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // ---------- Profile ----------
  const existingProfile = await prisma.profile.findFirst();
  if (!existingProfile) {
    await prisma.profile.create({
      data: {
        name: "Priyank Desai",
        title: "Head of Product Development",
        tagline:
          "I design, build and scale digital products — from fintech platforms to freelance ventures — across the full stack.",
        bio: "I'm a product-minded engineer and technology leader based in Vapi, Gujarat, India. I started writing code in 2011 as a part-time developer and have spent the years since building software across nearly every layer of the stack - from freelance client websites to enterprise product platforms. Today I lead Product Development, Engineering and DevOps as Head of Product Development at YallaPay, a fintech e-wallet company, where I work at the intersection of team leadership, product strategy and hands-on architecture. I also shape UI/UX, design systems and brand direction so complex products feel clear, consistent and trusted. Along the way I've been an IT Head, a Product Manager and a Team Lead driving digital transformation - and I still take on select freelance projects for clients who need a partner who can own a build end to end.",
        email: "hello@priyankdesai.in",
        phone: "+918347985001",
        location: "Vapi, Gujarat, India",
        avatarUrl: "/uploads/priyank-desai-profile.jpeg",
        resumeUrl: null,
        githubUrl: "https://github.com/",
        linkedinUrl: "https://www.linkedin.com/in/webdevpriyank/",
        twitterUrl: null,
        yearsActive: 2011,
      },
    });
    console.log("Created profile");
  }

  // ---------- Experience ----------
  const experienceCount = await prisma.experience.count();
  if (experienceCount === 0) {
    await prisma.experience.createMany({
      data: [
        {
          role: "Head of Product Development",
          company: "YallaPay EWallet",
          companyUrl: "https://yallapay.mobi/",
          location: "Remote",
          startDate: "2026",
          endDate: null,
          current: true,
          description:
            "Leading product development, engineering and DevOps for a fintech e-wallet platform. Own the product roadmap end to end, manage the engineering team, and drive infrastructure and reliability decisions for a system handling real-time payments at scale.",
          order: 0,
        },
        {
          role: "Team Lead — Digital Transformation",
          company: "Mobibox Softech",
          companyUrl: null,
          location: "Vapi, Gujarat, India",
          startDate: "2024",
          endDate: "2026",
          current: false,
          description:
            "Led a cross-functional engineering team delivering digital transformation projects for clients, spanning custom web platforms, API integrations and modernization of legacy systems.",
          order: 1,
        },
        {
          role: "Product Manager",
          company: "SendMe Technologies",
          companyUrl: null,
          location: "India",
          startDate: "2020",
          endDate: "2024",
          current: false,
          description:
            "Owned product strategy and execution, working closely with engineering and design to ship features, prioritize the roadmap, and translate business requirements into shippable product.",
          order: 2,
        },
        {
          role: "IT Head",
          company: "Quality Catalyst",
          companyUrl: null,
          location: "India",
          startDate: "2019",
          endDate: "2020",
          current: false,
          description:
            "Managed the company's IT function — infrastructure, internal tooling and technology strategy — while continuing to ship software hands-on.",
          order: 3,
        },
        {
          role: "Freelance Developer",
          company: "Self-employed",
          companyUrl: null,
          location: "Remote",
          startDate: "2014",
          endDate: null,
          current: true,
          description:
            "Design and build websites, web apps and business systems for clients across pest control, fire safety, travel, legal, finance, hospitality and more — handling everything from architecture to deployment. See the Projects section for a selection of clients.",
          order: 4,
        },
        {
          role: "Part-time Developer",
          company: "Self-employed",
          companyUrl: null,
          location: "Vapi, Gujarat, India",
          startDate: "2011",
          endDate: "2014",
          current: false,
          description:
            "Started building software part-time while studying — small websites and tools that laid the foundation for a full-time career in product engineering.",
          order: 5,
        },
      ],
    });
    console.log("Created experience entries");
  }

  await prisma.experience.updateMany({
    where: { company: "YallaPay EWallet", companyUrl: null },
    data: { companyUrl: "https://yallapay.mobi/" },
  });

  // ---------- Skills ----------
  const categoryCount = await prisma.skillCategory.count();
  if (categoryCount === 0) {
    await prisma.skillCategory.create({
      data: {
        name: "Backend & Languages",
        order: 0,
        skills: {
          create: [
            { name: ".NET", level: 88, order: 0 },
            { name: "Node.js", level: 95, order: 1 },
            { name: "Python", level: 85, order: 2 },
            { name: "Laravel (PHP)", level: 82, order: 3 },
            { name: "REST & GraphQL APIs", level: 95, order: 4 },
          ],
        },
      },
    });

    await prisma.skillCategory.create({
      data: {
        name: "Frontend & Mobile",
        order: 1,
        skills: {
          create: [
            { name: "Next.js", level: 95, order: 0 },
            { name: "React.js", level: 93, order: 1 },
            { name: "Flutter", level: 80, order: 2 },
            { name: "Tailwind CSS", level: 92, order: 3 },
          ],
        },
      },
    });

    await prisma.skillCategory.create({
      data: {
        name: "Databases",
        order: 2,
        skills: {
          create: [
            { name: "PostgreSQL", level: 90, order: 0 },
            { name: "MySQL", level: 90, order: 1 },
            { name: "MongoDB", level: 85, order: 2 },
            { name: "DynamoDB", level: 78, order: 3 },
            { name: "Redis", level: 82, order: 4 },
          ],
        },
      },
    });

    await prisma.skillCategory.create({
      data: {
        name: "Cloud, DevOps & Architecture",
        order: 3,
        skills: {
          create: [
            { name: "AWS", level: 87, order: 0 },
            { name: "Infrastructure Management", level: 88, order: 1 },
            { name: "Microservices", level: 90, order: 2 },
            { name: "DevOps / CI-CD", level: 85, order: 3 },
          ],
        },
      },
    });
    console.log("Created skill categories & skills");
  }

  // ---------- Projects ----------
  const projectCount = await prisma.project.count();
  if (projectCount === 0) {
    await prisma.project.createMany({
      data: [
        {
          title: "Heena Pest Control Services",
          client: "Heena Pest Control Services",
          url: "https://heenapestcontrol.com",
          imageUrl: null,
          description:
            "Business website for a pest control services provider — service listings, enquiry forms and a clean, trust-building design for local customers.",
          tags: "Website,Business,Services",
          featured: true,
          order: 0,
        },
        {
          title: "Magnum Fire Protection",
          client: "Magnum Fire Protection",
          url: "https://magnumgroups.in",
          imageUrl: null,
          description:
            "Corporate website for a fire safety and protection systems company, showcasing products, certifications and project portfolio.",
          tags: "Website,Corporate,Industrial",
          featured: true,
          order: 1,
        },
        {
          title: "My Holiday Trip",
          client: "My Holiday Trip",
          url: "https://myholidaytrip.in",
          imageUrl: null,
          description:
            "Travel and holiday packages platform with destination listings and enquiry-driven booking flow.",
          tags: "Website,Travel,Booking",
          featured: true,
          order: 2,
        },
        {
          title: "DR Investment Services LLP",
          client: "DR Investment Services LLP",
          url: null,
          imageUrl: null,
          description:
            "Web presence for a financial investment services firm, built to communicate trust and present service offerings clearly.",
          tags: "Website,Finance",
          featured: false,
          order: 3,
        },
        {
          title: "Bihag Bhavsar & Co.",
          client: "Bihag Bhavsar & Co.",
          url: null,
          imageUrl: null,
          description:
            "Professional services website for a chartered accountancy / consultancy practice.",
          tags: "Website,Professional Services",
          featured: false,
          order: 4,
        },
        {
          title: "Pardiwala and Associates",
          client: "Pardiwala and Associates",
          url: null,
          imageUrl: null,
          description:
            "Website for a legal / associates firm, presenting practice areas and contact channels for prospective clients.",
          tags: "Website,Legal,Professional Services",
          featured: false,
          order: 5,
        },
        {
          title: "Force Actuators",
          client: "Force Actuators",
          url: null,
          imageUrl: null,
          description:
            "Industrial manufacturing company website showcasing actuator products and technical specifications.",
          tags: "Website,Industrial,Manufacturing",
          featured: false,
          order: 6,
        },
        {
          title: "Hotel Cidade De Daman",
          client: "Hotel Cidade De Daman",
          url: null,
          imageUrl: null,
          description:
            "Hospitality website for a hotel, featuring rooms, amenities and booking enquiries.",
          tags: "Website,Hospitality,Travel",
          featured: false,
          order: 7,
        },
        {
          title: "Om Car Consultancy",
          client: "Om Car Consultancy",
          url: null,
          imageUrl: null,
          description:
            "Automobile consultancy website helping customers browse services and get in touch.",
          tags: "Website,Automotive",
          featured: false,
          order: 8,
        },
        {
          title: "Kudrat Bio Energy",
          client: "Kudrat Bio Energy",
          url: null,
          imageUrl: null,
          description:
            "Corporate website for a bio-energy company, presenting sustainability-focused products and operations.",
          tags: "Website,Energy,Sustainability",
          featured: false,
          order: 9,
        },
      ],
    });
    console.log("Created projects");
  }

  const existingYallaPayProject = await prisma.project.findFirst({
    where: { url: "https://yallapay.mobi/" },
  });

  if (!existingYallaPayProject) {
    await prisma.project.create({
      data: {
        title: "YallaPay Fintech Super App",
        client: "YallaPay",
        url: "https://yallapay.mobi/",
        imageUrl: null,
        description:
          "White-label fintech super-app platform spanning digital wallets, P2P and QR payments, marketplace commerce, card issuing, cash networks, KYC/AML, enterprise payroll and a real-time double-entry ledger. As Head of Product Development, I lead product strategy, engineering delivery, DevOps and platform reliability.",
        tags: "Fintech,Payments,Digital Wallet,Product Leadership",
        featured: true,
        order: -1,
      },
    });
    console.log("Created YallaPay project");
  }

  console.log("Seeding complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
