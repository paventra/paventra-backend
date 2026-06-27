/**
 * Seeds the database with the SAME content currently hardcoded across the
 * Paventra frontend (src/lib/projects.ts, About/Services/Journal/
 * Testimonials components) — so the admin panel opens to a site that
 * looks exactly like production on day one, instead of empty tables or
 * generic "Lorem ipsum" rows.
 *
 * Run with: npm run seed
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@paventra.com";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe123!";
  const name = process.env.SEED_ADMIN_NAME ?? "Studio Admin";

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`✓ Admin user already exists (${email}) — skipping`);
    return;
  }

  const hashed = await bcrypt.hash(password, 12);
  await prisma.user.create({
    data: { name, email, password: hashed, role: "SUPER_ADMIN" },
  });
  console.log(`✓ Created SUPER_ADMIN user: ${email} (password set from SEED_ADMIN_PASSWORD)`);
}

async function seedHero() {
  const count = await prisma.heroSection.count();
  if (count > 0) return console.log("✓ Hero already seeded — skipping");

  await prisma.heroSection.create({
    data: {
      eyebrow: "Paventra Architects",
      titleLine1: "Crafting Architecture",
      titleLine2: "That Endures.",
      videoQuery: "modern architecture cinematic exterior",
      active: true,
    },
  });
  console.log("✓ Seeded hero section");
}

async function seedAbout() {
  const count = await prisma.aboutPage.count();
  if (count === 0) {
    await prisma.aboutPage.create({
      data: {
        eyebrow: "Founder Story",
        headline: "A practice built on the belief that a building should outlast its own trends.",
        companyDescription:
          "Paventra began as a one-room studio with a single residential commission and a conviction: that architecture done well does not need to announce itself. Over a decade, that conviction has carried the studio from individual houses to institutional and commercial work across Gujarat and beyond.",
        philosophy:
          "Every commission starts with the site, not a style. The building should feel inevitable once it is built.",
        vision:
          "To be the studio Indian clients trust with the buildings they plan to keep in the family for generations.",
        mission:
          "Deliver architecture of lasting material honesty, resolved in full before the first foundation is poured.",
        heroImageQuery: "architecture studio drawing desk",
        experienceYears: 13,
      },
    });
    console.log("✓ Seeded about page");
  } else {
    console.log("✓ About page already seeded — skipping");
  }

  const teamCount = await prisma.teamMember.count();
  if (teamCount === 0) {
    await prisma.teamMember.createMany({
      data: [
        { name: "Aarav Mehta", designation: "Founding Principal", displayOrder: 0 },
        { name: "Ishaan Desai", designation: "Director of Design", displayOrder: 1 },
        { name: "Riya Trivedi", designation: "Head of Interiors", displayOrder: 2 },
        { name: "Kunal Bhatt", designation: "Studio Manager", displayOrder: 3 },
      ],
    });
    console.log("✓ Seeded team members");
  } else {
    console.log("✓ Team members already seeded — skipping");
  }

  const timelineCount = await prisma.timelineEntry.count();
  if (timelineCount === 0) {
    await prisma.timelineEntry.createMany({
      data: [
        { year: "2011", text: "Studio founded in Ahmedabad with a single residential commission.", displayOrder: 0 },
        {
          year: "2015",
          text: "First institutional project — a riverside reading room — opens to the public.",
          displayOrder: 1,
        },
        { year: "2019", text: "Practice expands into interior design and master planning.", displayOrder: 2 },
        { year: "2023", text: "Studio crosses thirty completed projects across five cities.", displayOrder: 3 },
      ],
    });
    console.log("✓ Seeded timeline entries");
  } else {
    console.log("✓ Timeline already seeded — skipping");
  }
}

async function seedServices() {
  const count = await prisma.service.count();
  if (count > 0) return console.log("✓ Services already seeded — skipping");

  const services = [
    {
      title: "Architecture Design",
      slug: "architecture",
      shortDescription:
        "Full architectural design services from concept through construction documentation, for residential, commercial, and institutional clients.",
      displayOrder: 0,
    },
    {
      title: "Interior Design",
      slug: "interiors",
      shortDescription:
        "Interior planning, joinery, lighting, and finishes designed as a continuation of the building's architecture.",
      displayOrder: 1,
    },
    {
      title: "Landscape Design",
      slug: "landscape",
      shortDescription: "Site and garden design integrated with the building from the earliest stage of planning.",
      displayOrder: 2,
    },
    {
      title: "Master Planning",
      slug: "planning",
      shortDescription:
        "Masterplans for multi-acre and mixed-use sites, balancing density, circulation, and open space.",
      displayOrder: 3,
    },
    {
      title: "3D Visualization",
      slug: "visualization",
      shortDescription:
        "Photoreal renders and walkthroughs used internally for design decisions and externally for client presentation.",
      displayOrder: 4,
    },
    {
      title: "Project Management",
      slug: "management",
      shortDescription: "On-site construction administration to hold every detail to the standard set in the drawings.",
      displayOrder: 5,
    },
  ];
  await prisma.service.createMany({ data: services });
  console.log(`✓ Seeded ${services.length} services`);
}

async function seedMaterials() {
  const count = await prisma.material.count();
  if (count > 0) return console.log("✓ Materials already seeded — skipping");

  const materials = [
    {
      name: "Concrete",
      detail: "Board-formed and left exposed, used as the primary structural and finish material across institutional work.",
      imageQuery: "concrete texture architecture",
      displayOrder: 0,
    },
    {
      name: "Wood",
      detail: "Locally sourced teak and sheesham for joinery, flooring, and select structural ceilings.",
      imageQuery: "wood texture architecture",
      displayOrder: 1,
    },
    {
      name: "Stone",
      detail: "Regional sandstone and basalt for cladding, screens, and ground-floor plinths.",
      imageQuery: "stone texture architecture facade",
      displayOrder: 2,
    },
    {
      name: "Glass",
      detail: "Low-iron glazing used sparingly, framed in slim steel to keep sightlines uninterrupted.",
      imageQuery: "glass facade architecture texture",
      displayOrder: 3,
    },
    {
      name: "Steel",
      detail: "Exposed structural steel left unpainted where climate and detailing allow.",
      imageQuery: "steel structure architecture texture",
      displayOrder: 4,
    },
  ];
  await prisma.material.createMany({ data: materials });
  console.log(`✓ Seeded ${materials.length} materials`);
}

async function seedProjects() {
  const count = await prisma.project.count();
  if (count > 0) return console.log("✓ Projects already seeded — skipping");

  const projects = [
    {
      slug: "kankaria-residence",
      title: "Kankaria Residence",
      category: "Residential",
      location: "Ahmedabad",
      year: "2024",
      size: "large",
      blurb: "A courtyard house organized around a single shaft of light.",
      imageQuery: "modern minimalist concrete house courtyard",
      featured: true,
    },
    {
      slug: "sabarmati-pavilion",
      title: "Sabarmati Pavilion",
      category: "Institutional",
      location: "Ahmedabad",
      year: "2023",
      size: "small",
      blurb: "A riverside reading room in board-formed concrete.",
      imageQuery: "concrete pavilion riverside architecture",
      featured: true,
    },
    {
      slug: "diamond-bourse-annex",
      title: "Diamond Bourse Annex",
      category: "Commercial",
      location: "Surat",
      year: "2024",
      size: "large",
      blurb: "An exchange floor wrapped in a perforated stone screen.",
      imageQuery: "modern commercial building facade stone screen",
      featured: true,
    },
    {
      slug: "alkapuri-loft",
      title: "Alkapuri Loft",
      category: "Interior Design",
      location: "Vadodara",
      year: "2022",
      size: "small",
      blurb: "A double-height loft carved from a 1970s mill office.",
      imageQuery: "minimalist loft interior double height",
      featured: false,
    },
    {
      slug: "worli-tower",
      title: "Worli Tower",
      category: "Commercial",
      location: "Mumbai",
      year: "2023",
      size: "large",
      blurb: "A sea-facing tower stepped to soften its own height.",
      imageQuery: "modern tower building skyline waterfront",
      featured: true,
    },
    {
      slug: "lutyens-retreat",
      title: "Lutyens Retreat",
      category: "Hospitality",
      location: "Delhi",
      year: "2021",
      size: "small",
      blurb: "A six-room retreat set into a walled colonial garden.",
      imageQuery: "boutique hotel courtyard garden architecture",
      featured: false,
    },
    {
      slug: "vastrapur-masterplan",
      title: "Vastrapur Masterplan",
      category: "Urban Planning",
      location: "Ahmedabad",
      year: "2025",
      size: "large",
      blurb: "A lakefront masterplan for forty acres of mixed use.",
      imageQuery: "urban masterplan aerial lakefront development",
      featured: false,
    },
    {
      slug: "dumas-house",
      title: "Dumas House",
      category: "Residential",
      location: "Surat",
      year: "2022",
      size: "small",
      blurb: "A weekend house that disappears into the dune line.",
      imageQuery: "minimalist beach house dune architecture",
      featured: false,
    },
  ];

  for (const project of projects) {
    await prisma.project.create({
      data: {
        ...project,
        designBrief:
          "The client asked for a building that would hold its own materials and light for decades, not a single season of photographs.",
        challenge:
          "A tight site with restricted access, a difficult solar orientation, and a budget that left no room for decorative excess.",
        solution:
          "A simplified envelope, a single material story, and a plan organized around one generous, light-filled core space.",
        siteContext:
          "Every Paventra project begins with a site study — sun path, prevailing wind, neighboring structures, and existing ground conditions — recorded before any massing decisions are made.",
      },
    });
  }
  console.log(`✓ Seeded ${projects.length} projects`);
}

async function seedTestimonials() {
  const count = await prisma.testimonial.count();
  if (count > 0) return console.log("✓ Testimonials already seeded — skipping");

  await prisma.testimonial.createMany({
    data: [
      {
        clientName: "R. Mehta",
        projectName: "Kankaria Residence",
        review: "Paventra understood the site better than we did. The house feels like it has always been there.",
        displayOrder: 0,
      },
      {
        clientName: "A. Shah",
        projectName: "Diamond Bourse Annex",
        review: "Every drawing arrived resolved down to the last detail. Nothing was left for the contractor to guess.",
        displayOrder: 1,
      },
      {
        clientName: "N. Kapoor",
        projectName: "Worli Tower",
        review: "They pushed back on our brief in the first meeting — and the building is better for it.",
        displayOrder: 2,
      },
    ],
  });
  console.log("✓ Seeded testimonials");
}

async function seedJournal() {
  const count = await prisma.journalPost.count();
  if (count > 0) return console.log("✓ Journal posts already seeded — skipping");

  const posts = [
    {
      slug: "material-research-board-formed-concrete",
      category: "Material Research",
      title: "Why We Keep Returning to Board-Formed Concrete",
      excerpt: "On the texture, cost, and discipline of a material that punishes mistakes and rewards patience.",
      imageQuery: "concrete texture architecture detail",
    },
    {
      slug: "case-study-kankaria-residence",
      category: "Case Studies",
      title: "Inside the Kankaria Residence",
      excerpt: "A walkthrough of the courtyard house's single governing idea, from concept to construction.",
      imageQuery: "modern minimalist concrete house courtyard",
    },
    {
      slug: "design-insights-orientation",
      category: "Design Insights",
      title: "Designing for Ahmedabad's Sun, Not Against It",
      excerpt: "Notes on orientation, shading, and why we still draw sun-path studies by hand.",
      imageQuery: "architecture sunlight shadow facade",
    },
    {
      slug: "architecture-trends-2026",
      category: "Architecture Trends",
      title: "What We're Watching in Indian Architecture This Year",
      excerpt: "A studio-level view of the trends worth following and the ones worth ignoring.",
      imageQuery: "modern indian architecture building",
    },
  ];

  for (const post of posts) {
    await prisma.journalPost.create({
      data: {
        ...post,
        content: `<p>${post.excerpt}</p><p>Replace this placeholder paragraph with the full article body using the rich text editor in the admin panel.</p>`,
        published: true,
        publishedAt: new Date(),
      },
    });
  }
  console.log(`✓ Seeded ${posts.length} journal posts`);
}

async function seedContactInfo() {
  const count = await prisma.contactInfo.count();
  if (count > 0) return console.log("✓ Contact info already seeded — skipping");

  await prisma.contactInfo.create({
    data: {
      officeAddress: "Ahmedabad, Gujarat, India",
      city: "Ahmedabad",
      state: "Gujarat",
      country: "India",
    },
  });
  console.log("✓ Seeded contact info");
}

async function main() {
  console.log("Seeding Paventra database with live-site content...\n");
  await seedAdmin();
  await seedHero();
  await seedAbout();
  await seedServices();
  await seedMaterials();
  await seedProjects();
  await seedTestimonials();
  await seedJournal();
  await seedContactInfo();
  console.log("\nDone.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
