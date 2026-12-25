import { db, statesTable, citiesTable, skillsTable, teamMembersTable, usersTable, groupsTable, eventsTable, expertiseTable } from "@workspace/db";
import bcrypt from "bcryptjs";

const EXPERTISE_LIST = [
  "Public speaking",
  "Storytelling",
  "Debating",
  "Professional writing",
  "Leadership",
  "Negotiation",
  "Content writing",
  "Copywriting",
  "Video editing",
  "Photography",
  "Videography",
  "Graphic design",
  "Animation",
  "Scriptwriting",
  "Voice-over",
  "Social media management",
  "SEO",
  "Paid ads",
  "Email marketing",
  "Influencer marketing",
  "Content strategy",
  "Marketing analytics",
  "Community management",
  "Market research",
  "Programming",
  "Web development",
  "App development",
  "No-code tools",
  "AI tool usage",
  "Prompt writing",
  "UI/UX design",
  "Cybersecurity",
  "Cloud computing",
  "Excel",
  "PowerPoint",
  "Word",
  "Data analysis",
  "Data visualisation",
  "SQL",
  "Statistics",
  "Dashboards",
  "Accounting",
  "Sales",
  "Entrepreneurship",
  "Project management",
  "Event management",
  "Foreign languages",
  "Cooking",
  "Digital safety and etiquette",
  "Singing",
  "Guitar",
  "Keyboard or piano",
  "Music production and beat making",
  "Dance choreography",
  "Sketching and portraits",
  "Digital illustration",
  "Interior and room design",
  "Makeup artistry",
  "Acting and theatre",
  "Stand-up comedy",
  "Songwriting and rap",
  "Reels and Shorts creation",
  "Thumbnail design",
  "Motion graphics",
  "UGC ad creation",
  "AI image and video creation",
  "3D modelling (Blender)",
  "Game development",
  "Shopify store setup",
  "AI chatbot and agent building",
  "Notion setup and templates",
  "Live streaming",
  "Meme marketing",
  "Robotics",
  "Arduino and electronics",
  "3D printing",
  "CAD design",
  "PC building and repair",
  "Git and GitHub",
  "Competitive programming",
  "Machine learning projects",
  "Chess",
  "Yoga",
  "Gym training",
  "Badminton",
  "Table tennis",
  "Cricket",
  "Football",
  "Basketball",
  "Subject tutoring",
  "Entrance exam mentoring (JEE, NEET, CUET, CAT)",
  "Hackathon mentoring",
  "Quizzing",
  "Case competitions",
  "Pitch deck making",
  "Anchoring and emceeing",
  "Sponsorship outreach",
  "Study abroad application guidance",
  "Fashion styling",
  "Baking",
];

async function seed() {
  console.log("Seeding database...");

  // States
  const states = await db.insert(statesTable).values([
    { name: "Maharashtra" },
    { name: "Delhi" },
    { name: "Karnataka" },
    { name: "Tamil Nadu" },
    { name: "Gujarat" },
    { name: "Rajasthan" },
    { name: "West Bengal" },
    { name: "Uttar Pradesh" },
    { name: "Telangana" },
    { name: "Madhya Pradesh" },
    { name: "Punjab" },
    { name: "Haryana" },
  ]).onConflictDoNothing().returning();
  console.log(`Seeded ${states.length} states`);

  const allStates = await db.select().from(statesTable);
  const stateMap = Object.fromEntries(allStates.map(s => [s.name, s.id]));

  // Cities
  const cities = await db.insert(citiesTable).values([
    { name: "Mumbai", stateId: stateMap["Maharashtra"], status: "ACTIVE" },
    { name: "Pune", stateId: stateMap["Maharashtra"], status: "ACTIVE" },
    { name: "Nagpur", stateId: stateMap["Maharashtra"], status: "UPCOMING" },
    { name: "New Delhi", stateId: stateMap["Delhi"], status: "ACTIVE" },
    { name: "Bengaluru", stateId: stateMap["Karnataka"], status: "ACTIVE" },
    { name: "Mysuru", stateId: stateMap["Karnataka"], status: "UPCOMING" },
    { name: "Chennai", stateId: stateMap["Tamil Nadu"], status: "ACTIVE" },
    { name: "Ahmedabad", stateId: stateMap["Gujarat"], status: "ACTIVE" },
    { name: "Surat", stateId: stateMap["Gujarat"], status: "UPCOMING" },
    { name: "Jaipur", stateId: stateMap["Rajasthan"], status: "ACTIVE" },
    { name: "Kolkata", stateId: stateMap["West Bengal"], status: "ACTIVE" },
    { name: "Lucknow", stateId: stateMap["Uttar Pradesh"], status: "ACTIVE" },
    { name: "Hyderabad", stateId: stateMap["Telangana"], status: "ACTIVE" },
    { name: "Bhopal", stateId: stateMap["Madhya Pradesh"], status: "UPCOMING" },
    { name: "Chandigarh", stateId: stateMap["Punjab"], status: "UPCOMING" },
    { name: "Gurugram", stateId: stateMap["Haryana"], status: "ACTIVE" },
  ]).onConflictDoNothing().returning();
  console.log(`Seeded ${cities.length} cities`);

  // Skills
  const skills = await db.insert(skillsTable).values([
    { name: "Web Development" },
    { name: "Graphic Design" },
    { name: "Video Editing" },
    { name: "Photography" },
    { name: "Content Writing" },
    { name: "Social Media Marketing" },
    { name: "Public Speaking" },
    { name: "Event Management" },
    { name: "UI/UX Design" },
    { name: "Data Science" },
    { name: "Mobile Development" },
    { name: "Entrepreneurship" },
    { name: "Music" },
    { name: "Dance" },
    { name: "Art & Illustration" },
    { name: "Finance" },
    { name: "Leadership" },
    { name: "Community Building" },
  ]).onConflictDoNothing().returning();
  console.log(`Seeded ${skills.length} skills`);

  // Expertise (Appendix A)
  const expertise = await db.insert(expertiseTable).values(EXPERTISE_LIST.map((name) => ({ name }))).onConflictDoNothing().returning();
  console.log(`Seeded ${expertise.length} expertise options`);

  // Team Members
  const teamMembers = await db.insert(teamMembersTable).values([
    { name: "Arjun Sharma", roleTitle: "Founder & CEO", section: "FOUNDER", displayOrder: 1, photoUrl: null, socialLinks: { instagram: "https://instagram.com/arjunsharma", linkedin: "https://linkedin.com/in/arjunsharma" } },
    { name: "Priya Patel", roleTitle: "Co-Founder & Head of Operations", section: "FOUNDER", displayOrder: 2, photoUrl: null, socialLinks: { linkedin: "https://linkedin.com/in/priyapatel" } },
    { name: "Rohan Mehta", roleTitle: "Head of Technology", section: "CORE", displayOrder: 3, photoUrl: null, socialLinks: { linkedin: "https://linkedin.com/in/rohanmehta" } },
    { name: "Ananya Iyer", roleTitle: "Head of Community", section: "CORE", displayOrder: 4, photoUrl: null, socialLinks: { instagram: "https://instagram.com/ananyaiyer" } },
    { name: "Kiran Reddy", roleTitle: "City Lead - Hyderabad", section: "CORE", displayOrder: 5, photoUrl: null, socialLinks: {} },
    { name: "Sneha Kulkarni", roleTitle: "Head of Events", section: "CORE", displayOrder: 6, photoUrl: null, socialLinks: {} },
    { name: "Dr. Vikram Nair", roleTitle: "Strategic Advisor", section: "ADVISOR", displayOrder: 7, photoUrl: null, socialLinks: { linkedin: "https://linkedin.com/in/drvikramnair" } },
    { name: "Ms. Lakshmi Bose", roleTitle: "Education Advisor", section: "ADVISOR", displayOrder: 8, photoUrl: null, socialLinks: {} },
  ]).onConflictDoNothing().returning();
  console.log(`Seeded ${teamMembers.length} team members`);

  // Admin user
  const adminHash = await bcrypt.hash("Admin@12345", 12);
  const adminUsers = await db.insert(usersTable).values([
    { name: "NetVent Admin", email: "admin@netvent.in", passwordHash: adminHash, role: "ADMIN" },
  ]).onConflictDoNothing().returning();
  console.log(`Seeded ${adminUsers.length} admin users`);

  // Groups
  const groups = await db.insert(groupsTable).values([
    { name: "Tech & Startups", description: "Discuss the latest in technology, share startup ideas, and connect with fellow tech enthusiasts." },
    { name: "Creative Arts", description: "A space for designers, photographers, musicians, and artists to share work and inspire each other." },
    { name: "Career & Internships", description: "Share opportunities, ask for advice, and help each other navigate career growth." },
    { name: "Sports & Fitness", description: "Stay active together — share workout tips, organize games, and motivate each other." },
    { name: "Campus Life", description: "Everything about college — tips, experiences, hostel life, and more." },
    { name: "Social Impact", description: "Youth-led initiatives, volunteering, and making a difference in our communities." },
  ]).onConflictDoNothing().returning();
  console.log(`Seeded ${groups.length} groups`);

  // Events
  const events = await db.insert(eventsTable).values([
    {
      title: "NetVent Parivaar Mumbai Meetup 2026",
      description: "Join us for our flagship Mumbai meetup where members come together to network, share ideas, and celebrate the NetVent community. Expect inspiring talks, collaborative workshops, and a whole lot of fun!",
      venue: "IIT Bombay, Powai, Mumbai",
      eventDate: new Date("2026-07-15T10:00:00Z"),
      status: "UPCOMING",
    },
    {
      title: "Bengaluru Youth Summit 2026",
      description: "A one-day summit for youth leaders and changemakers across Bengaluru. Panels, fireside chats, and networking sessions.",
      venue: "Christ University, Bengaluru",
      eventDate: new Date("2026-08-20T09:00:00Z"),
      status: "UPCOMING",
    },
    {
      title: "National Parivaar Day 2025",
      description: "Our biggest annual gathering where all chapters come together for a national celebration of community.",
      venue: "Indira Gandhi Indoor Stadium, New Delhi",
      eventDate: new Date("2025-12-10T09:00:00Z"),
      status: "PAST",
    },
    {
      title: "Hyderabad Chapter Launch",
      description: "The official launch of the NetVent Hyderabad chapter with founding members and community leaders.",
      venue: "Gachibowli, Hyderabad",
      eventDate: new Date("2025-11-05T11:00:00Z"),
      status: "PAST",
    },
  ]).onConflictDoNothing().returning();
  console.log(`Seeded ${events.length} events`);

  console.log("\n✅ Seed complete!");
  console.log("  Admin login: admin@netvent.in / Admin@12345");
}

seed().then(() => process.exit(0)).catch((err) => { console.error(err); process.exit(1); });
