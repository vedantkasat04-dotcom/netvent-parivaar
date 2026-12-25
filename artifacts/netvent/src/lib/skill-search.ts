// Smart skill search: typing a word also finds related skills (cooking -> baking, "ai animator" -> AI image and video creation).
// Keys are skill names in lower case. Values are related words people might type.
const KEYWORDS: Record<string, string> = {
  "public speaking": "speech speaker talk presentation stage oratory",
  "storytelling": "story narrative stories writing",
  "debating": "debate debater argument mun model un parliamentary",
  "professional writing": "writer writing email report business letter",
  "leadership": "leader lead team manage captain",
  "negotiation": "negotiate deal bargain",
  "content writing": "writer writing blog article content creator",
  "copywriting": "copywriter copy ad copy writing captions",
  "video editing": "editor edit editing video premiere capcut davinci final cut reels",
  "photography": "photo photographer camera shoot",
  "videography": "video videographer camera film shoot cinematography filmmaking",
  "graphic design": "designer design canva photoshop illustrator poster logo branding",
  "animation": "animator animate animated cartoon 2d 3d motion ai video",
  "scriptwriting": "script screenplay writer writing film dialogue",
  "voice-over": "voice over voiceover dubbing narration audio speaker",
  "social media management": "social media instagram manager posting handle",
  "seo": "search engine optimization optimisation google ranking keywords",
  "paid ads": "ads advertising meta facebook google ads performance marketing",
  "email marketing": "email newsletter mailchimp campaign marketing",
  "influencer marketing": "influencer creator collaboration brand deals",
  "content strategy": "strategy content plan calendar marketing",
  "marketing analytics": "analytics marketing metrics data insights",
  "community management": "community builder building moderator manager engagement",
  "market research": "research survey customer insights competitor",
  "programming": "coding code coder developer software python java javascript c++",
  "web development": "web developer website html css react frontend backend coding",
  "app development": "app developer mobile android ios flutter coding",
  "no-code tools": "no code nocode low code bubble webflow zapier airtable automation",
  "ai tool usage": "ai tools chatgpt claude gemini artificial intelligence",
  "prompt writing": "prompt prompting prompt engineering ai chatgpt",
  "ui/ux design": "ui ux designer figma interface user experience app design wireframe",
  "cybersecurity": "security hacking ethical hacker cyber safety",
  "cloud computing": "cloud aws azure google cloud servers devops",
  "excel": "spreadsheet sheets formulas google sheets data",
  "powerpoint": "ppt slides presentation deck",
  "word": "document docs writing",
  "data analysis": "analyst analytics data excel python insights",
  "data visualisation": "visualization charts graphs power bi tableau dashboard",
  "sql": "database query mysql postgres data",
  "statistics": "stats maths math probability data",
  "dashboards": "dashboard power bi tableau reporting data",
  "accounting": "accounts tally gst finance bookkeeping tax",
  "sales": "selling salesperson pitch business development marketing",
  "entrepreneurship": "entrepreneur startup founder business",
  "project management": "project manager planning agile scrum management",
  "event management": "events organiser organizer planning conference fest",
  "foreign languages": "language french german spanish japanese korean english translation",
  "cooking": "cook chef food recipe kitchen baking meals cuisine",
  "digital safety and etiquette": "online safety netiquette cyber safety privacy",
  "singing": "singer vocals music song voice",
  "guitar": "guitarist music instrument strings",
  "keyboard or piano": "piano keyboard keys instrument music",
  "music production and beat making": "music producer beats fl studio ableton audio dj",
  "dance choreography": "dance dancer choreographer dancing",
  "sketching and portraits": "sketch drawing artist art portrait pencil",
  "digital illustration": "illustrator illustration drawing art procreate digital art",
  "interior and room design": "interior designer decor room home design",
  "makeup artistry": "makeup artist beauty cosmetics",
  "acting and theatre": "actor acting drama theatre theater stage",
  "stand-up comedy": "standup comedian comedy jokes humor humour",
  "songwriting and rap": "songwriter lyrics rapper rap music writing",
  "reels and shorts creation": "reels shorts instagram youtube short video creator",
  "thumbnail design": "thumbnail youtube design canva graphic",
  "motion graphics": "after effects motion animation animator video graphics",
  "ugc ad creation": "ugc user generated content ads creator video ad brand",
  "ai image and video creation": "ai videos ai video ai images ai image generative midjourney higgsfield runway sora animator artist",
  "3d modelling (blender)": "3d modeling model blender animator animation",
  "game development": "game developer unity unreal gaming games coding",
  "shopify store setup": "shopify ecommerce e-commerce online store website dropshipping",
  "ai chatbot and agent building": "chatbot bot ai agent automation ai tools",
  "notion setup and templates": "notion templates productivity workspace organising",
  "live streaming": "streamer streaming twitch youtube live obs",
  "meme marketing": "memes meme page humor social media marketing",
  "robotics": "robot robots arduino engineering automation",
  "arduino and electronics": "arduino electronics circuits iot hardware robotics",
  "3d printing": "3d printer printing cad hardware maker",
  "cad design": "cad autocad solidworks fusion 360 engineering design 3d",
  "pc building and repair": "pc computer hardware gaming repair laptop",
  "git and github": "git github version control coding developer",
  "competitive programming": "codeforces leetcode coding dsa algorithms programming",
  "machine learning projects": "ml machine learning ai data science python",
  "chess": "chess player board game strategy",
  "yoga": "yoga fitness meditation wellness health",
  "gym training": "gym fitness workout trainer exercise health",
  "badminton": "badminton sports sport player racket",
  "table tennis": "table tennis ping pong sports sport player",
  "cricket": "cricket sports sport player batting bowling",
  "football": "football soccer sports sport player",
  "basketball": "basketball sports sport player",
  "subject tutoring": "tutor teaching teacher maths science study coaching",
  "entrance exam mentoring (jee, neet, cuet, cat)": "jee neet cuet cat exam mentor coaching entrance study",
  "hackathon mentoring": "hackathon mentor coding startup competition",
  "quizzing": "quiz quizzer trivia general knowledge",
  "case competitions": "case competition case study consulting business",
  "pitch deck making": "pitch deck startup presentation ppt investor slides",
  "anchoring and emceeing": "anchor emcee mc host hosting event speaker",
  "sponsorship outreach": "sponsor sponsorship funding partnerships fundraising sales",
  "study abroad application guidance": "study abroad abroad college application sop visa university admissions",
  "fashion styling": "fashion stylist styling outfits clothes",
  "baking": "baker bake cake cookies bread dessert cooking chef food pastry",
};

const STOP = new Set(["and", "or", "of", "the", "for", "in", "with", "a", "an", "to", "i", "do", "can"]);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#/ ]+/g, " ").replace(/\s+/g, " ").trim();

function words(s: string): string[] {
  return norm(s).split(" ").filter(Boolean);
}

function matchesToken(token: string, haystackWords: string[]): boolean {
  if (token.length <= 2) return haystackWords.includes(token);
  return haystackWords.some((w) => w.startsWith(token) || (token.length >= 4 && w.length >= 4 && token.startsWith(w)));
}

/** Returns skills that match the typed text, best match first. An empty query returns everything. */
export function filterSkills<T extends { name: string }>(options: T[], query: string): T[] {
  const q = norm(query);
  if (!q) return options;
  const tokens = words(q).filter((t) => !STOP.has(t));
  if (tokens.length === 0) return options;

  const scored = options.map((opt, index) => {
    const name = norm(opt.name);
    const nameWords = words(opt.name);
    const extra = words(KEYWORDS[name] ?? "");
    const all = [...nameWords, ...extra];
    let score = 0;
    if (name.includes(q)) score += 10;
    // The whole typed phrase appears in the related words (e.g. "ai videos")
    if (norm(KEYWORDS[name] ?? "").includes(q)) score += 6;
    for (const t of tokens) {
      if (matchesToken(t, nameWords)) score += 3;
      else if (matchesToken(t, extra)) score += 2;
    }
    return { opt, index, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((s) => s.opt);
}
