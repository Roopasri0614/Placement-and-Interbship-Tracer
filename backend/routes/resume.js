// =============================================================
//  backend/routes/resume.js  — FIXED VERSION
//  Fixes:
//    1. 10th/12th % — added fallback education-section scanner
//    2. Projects — handles "Title : Jan 2026 - Present" date-suffixed titles
//                  and correctly strips date ranges from title text
//    3. Name — removed "sri" from REJECT_NAME so South Indian names work
// =============================================================

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Resume = require('../models/Resume');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

// ── Upload directory ──────────────────────────────────────────────────────────
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `resume_${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.doc', '.docx'];
    if (allowed.includes(path.extname(file.originalname).toLowerCase())) cb(null, true);
    else cb(new Error('Only PDF, DOC, DOCX files are allowed'));
  },
});

// ── Skill keywords ─────────────────────────────────────────────────────────────
const COMMON_SKILLS = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'Ruby', 'PHP',
  'Swift', 'Kotlin', 'Dart', 'Scala', 'R', 'C',
  'React', 'Vue', 'Angular', 'Next.js', 'Nuxt', 'Svelte', 'Node.js', 'Express',
  'FastAPI', 'Django', 'Flask', 'Spring', 'Laravel', 'Rails',
  'HTML', 'CSS', 'Tailwind', 'SASS', 'Bootstrap',
  'MongoDB', 'PostgreSQL', 'MySQL', 'SQLite', 'Redis', 'Firebase', 'DynamoDB', 'Oracle',
  'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD', 'Jenkins', 'GitHub Actions',
  'Git', 'Linux', 'Bash', 'REST', 'GraphQL', 'gRPC', 'WebSockets', 'Kafka',
  'TensorFlow', 'PyTorch', 'Scikit-learn', 'Pandas', 'NumPy', 'OpenCV', 'NLP',
  'Machine Learning', 'Deep Learning', 'Data Science', 'Data Analysis', 'Computer Vision',
  'Figma', 'Agile', 'Scrum', 'Jest', 'Cypress', 'Selenium',
  'DSA', 'Algorithms', 'OOP', 'Design Patterns', 'Microservices', 'SQL',
  'Flutter', 'React Native', 'Android', 'iOS', 'MATLAB', 'Assembly',
];

// ── Text extraction ────────────────────────────────────────────────────────────
async function extractTextFromFile(filePath, ext) {
  try {
    if (ext === '.pdf') {
      let pdfParse;
      try { pdfParse = require('pdf-parse'); }
      catch (e) { throw new Error('pdf-parse not installed — run: npm install  (in backend/)'); }
      const buf = fs.readFileSync(filePath);
      const data = await pdfParse(buf, { version: 'v1.10.100' });
      console.log(`[Resume] PDF extracted: ${data.text.length} chars`);
      return data.text || '';
    }
    if (ext === '.docx') {
      let mammoth;
      try { mammoth = require('mammoth'); }
      catch (e) { throw new Error('mammoth not installed — run: npm install mammoth  (in backend/)'); }
      const result = await mammoth.extractRawText({ path: filePath });
      console.log(`[Resume] DOCX extracted: ${result.value.length} chars`);
      return result.value || '';
    }
    return fs.readFileSync(filePath, 'utf8');
  } catch (err) {
    console.error('[Resume] Text extraction error:', err.message);
    return '';
  }
}

// ── Skills keyword match ───────────────────────────────────────────────────────
function extractSkillsFromText(text) {
  const upper = text.toUpperCase();
  const found = COMMON_SKILLS.filter(skill => {
    const esc = skill.replace(/[.+]/g, '\\$&').toUpperCase();
    const regex = new RegExp(`(?<![A-Z0-9])${esc}(?![A-Z0-9])`, 'i');
    return regex.test(upper);
  });
  console.log(`[Resume] Skills found (${found.length}): ${found.join(', ')}`);
  return found;
}

// ── Section headings list ──────────────────────────────────────────────────────
const SECTION_HEADINGS = [
  'education', 'experience', 'work experience', 'projects', 'project',
  'skills', 'technical skills', 'certifications', 'certification', 'courses',
  'achievements', 'publications', 'summary', 'objective', 'profile', 'contact',
  'internship', 'internships', 'training', 'about', 'about me', 'declaration',
  'extra curricular', 'extracurricular', 'activities', 'competitions', 'awards',
  'scholarships', 'languages', 'references', 'academic', 'academics',
  'academic details', 'personal details', 'personal information',
  'hobbies', 'interests', 'strengths', 'career objective',
];

function normalizeHeading(line) {
  return line.toLowerCase().replace(/[:\-_*•]+$/, '').replace(/\s+/g, ' ').trim();
}

function isAnyHeading(line) {
  const norm = normalizeHeading(line);
  return SECTION_HEADINGS.some(h =>
    norm === h || norm === h + 's' || norm === h.replace(/s$/, '')
  );
}

function getSectionLines(allLines, ...targetNames) {
  const targets = targetNames.map(t => t.toLowerCase().trim());
  let capturing = false;
  const result = [];
  for (const line of allLines) {
    const norm = normalizeHeading(line);
    const isTarget = targets.some(t => norm === t || norm === t + 's' || norm.startsWith(t + ' '));
    const isOtherSection = isAnyHeading(line) && !isTarget;
    if (isTarget) { capturing = true; continue; }
    if (capturing && isOtherSection) break;
    if (capturing && line.trim()) result.push(line.trim());
  }
  return result;
}

// ── Full profile extraction ────────────────────────────────────────────────────
function extractFullProfile(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const joined = lines.join(' ');

  // ── 1. Name ─────────────────────────────────────────────────────────────────
  let name = '';
  const labelM = joined.match(/(?:^|[\s,])(?:name|full\s+name)\s*[:\-]\s*([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+){1,3})/i);
  if (labelM) name = labelM[1].trim();

  if (!name) {
    // FIX: Removed "sri" from REJECT_NAME — it's a common South Indian name prefix
    // (e.g. "Sri Chaitanya" is a college but "SRI DEVA" could be a person's name)
    // We rely on the capitalisation + word-count check to filter out institution lines.
    const REJECT_NAME = /(?:school|college|university|institute|chaitanya|narayana|vidya|bhavan|public|higher|secondary|matriculation|engineer|developer|student|b\.tech|m\.tech|email|phone|address|objective|summary|skill|project|experience|education|profile|intern|trainee|resume|curriculum|vitae|designer|analyst|b\.?e\b|m\.?e\b|bca|mca|department|nagar|road|street|dist|hyderabad|chennai|bangalore|mumbai|delhi|andhra|telangana|pradesh|technology|solutions|pvt|ltd|tracker|system)/i;
    let lineIndex = 0;
    for (const line of lines.slice(0, 12)) {
      // Strip leading honorifics and unwanted chars
      const clean = line.replace(/^(?:Mr|Mrs|Ms|Dr|Prof|Er)\.\s*/i, '')
        .replace(/[^A-Za-z\s.]/g, ' ').replace(/\s+/g, ' ').trim();
      const words = clean.split(/\s+/).filter(w => w.length > 1);

      const isCapitalized = words.every(w => /^[A-Z]/.test(w));
      const minWords = lineIndex < 3 ? 1 : 2; // Allow 1-word name if in first 3 lines

      if (
        words.length >= minWords && words.length <= 5 &&
        clean.length >= 3 && clean.length <= 50 &&
        !REJECT_NAME.test(clean) &&
        (isCapitalized || (lineIndex < 3 && words.length >= 2)) // Looser capitalization check for top lines
      ) {
        name = words.join(' ');
        break;
      }
      lineIndex++;
    }
  }

  // ── 2. Email ────────────────────────────────────────────────────────────────
  const emailM = joined.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  const email = emailM ? emailM[0] : '';

  // ── 3. Phone ─────────────────────────────────────────────────────────────────
  const phoneM = joined.match(/(?:\+91[\s\-]?|91[\s\-]?|0)?[6-9]\d[\s\-]?\d{4}[\s\-]?\d{4}|(?:\+?1[\s\-]?)?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{4}/);
  const phone = phoneM ? phoneM[0].replace(/[\s\-]/g, '') : '';

  // ── 4. LinkedIn & GitHub ─────────────────────────────────────────────────────
  const liM = joined.match(/linkedin\.com\/in\/([A-Za-z0-9\-_%]+)/i);
  const ghM = joined.match(/github\.com\/([A-Za-z0-9\-_%]+)/i);
  const linkedin = liM ? `https://linkedin.com/in/${liM[1]}` : '';
  const github = ghM ? `https://github.com/${ghM[1]}` : '';

  // ── 5. Department ─────────────────────────────────────────────────────────────
  let department = '';
  const deptPatterns = [
    /(?:b\.?tech|m\.?tech|b\.?e|m\.?e|b\.?sc|m\.?sc|bca|mca)[,\s]+(?:in\s+)?([A-Za-z\s&]+?)(?:\s{2,}|\s*[,|()\d]|$)/i,
    /department\s+of\s+([A-Za-z\s&]+?)(?:\s{2,}|\s*[,|()\d]|$)/i,
  ];
  for (const pat of deptPatterns) {
    const m = joined.match(pat);
    if (m) {
      const candidate = m[1].trim().split(/\s+/).slice(0, 6).join(' ');
      if (!/college|university|institute|school|deemed/i.test(candidate)) {
        department = candidate;
        break;
      }
    }
  }
  if (!department) {
    const deptKeywords = [
      'computer science and engineering', 'computer science', 'information technology',
      'electronics and communication', 'electrical and electronics', 'mechanical engineering',
      'civil engineering', 'chemical engineering', 'artificial intelligence',
      'data science', 'cse', 'ece', 'eee', 'mech', 'it',
    ];
    for (const line of lines) {
      const low = line.toLowerCase().trim();
      const matched = deptKeywords.find(k => low === k || low.startsWith(k));
      if (matched && line.length < 80) {
        department = line.replace(/^[\-•]\s*/, '').trim().split(/\s+/).slice(0, 6).join(' ');
        break;
      }
    }
  }

  // ── 6. CGPA ──────────────────────────────────────────────────────────────────
  let cgpa = 0;
  const cgpaPatterns = [
    /(?:cgpa|c\.g\.p\.a|gpa|grade\s*point(?:\s*average)?)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(?:\/\s*\d+)?/i,
    /(\d+\.\d+)\s*\/\s*10(?:\s|$|[,.])/,
    /(\d+\.\d+)\s+out\s+of\s+10/i,
  ];
  for (const pat of cgpaPatterns) {
    const m = joined.match(pat);
    if (m) {
      const val = parseFloat(m[1]);
      if (val > 0 && val <= 100) {
        cgpa = val > 10 ? +(val / 10).toFixed(2) : val;
        break;
      }
    }
  }

  // ── 7. Batch / Graduation Year ───────────────────────────────────────────────
  let batch = '';
  const batchRangeM = joined.match(/(20\d{2})\s*[-–]\s*(20\d{2})/);
  if (batchRangeM) {
    batch = `${batchRangeM[1]}-${batchRangeM[2]}`;
  } else {
    const batchM2 =
      joined.match(/(?:batch(?:\s+of)?|graduating|graduation|class\s+of|passed?\s*(?:out)?)\s*[:\-]?\s*(20\d{2})/i) ||
      joined.match(/(20\d{2})\s*(?:batch|pass(?:ing|ed)?|graduate)/i);
    if (batchM2) batch = batchM2[1];
  }
  if (!batch) {
    const eduLines = getSectionLines(lines, 'education', 'academics', 'academic details', 'academic');
    for (const line of eduLines) {
      const m = line.match(/(20\d{2})\s*[-–]\s*(20\d{2})/);
      if (m) { batch = `${m[1]}-${m[2]}`; break; }
    }
  }

  // ── 8. 10th % ────────────────────────────────────────────────────────────────
  // FIX: Added education-section scanner as a fallback so we catch percentages
  // that appear on the same line as the school name without explicit "10th" keyword.
  // Also tightened the pattern to require a realistic percentage (50–100).
  let tenthPercent = 0;

  // Pass 1: look for explicit keyword anywhere in full text
  const tenthPatterns = [
    /(?:10th|ssc|x(?:th)?|matric(?:ulation)?|class\s*(?:x\b|10))[^\d]*(\d{2,3}(?:\.\d+)?)\s*%?/i,
    /(?:high\s*school|secondary\s*school)[^\d]*(\d{2,3}(?:\.\d+)?)\s*%/i,
  ];
  for (const pat of tenthPatterns) {
    const m = joined.match(pat);
    if (m) {
      const v = parseFloat(m[1]);
      if (v >= 50 && v <= 100) { tenthPercent = v; break; }
    }
  }

  // Pass 2: scan education section lines for a percentage on a line that mentions
  // secondary / school / kings / matriculation (handles resumes like Deva's)
  if (!tenthPercent) {
    const eduLines = getSectionLines(lines, 'education', 'academics', 'academic details', 'academic');
    // Look for lines that contain a school/secondary indicator AND a percentage
    for (const line of eduLines) {
      if (/(?:school|secondary|matriculation|s\.s\.c|10th|class\s*x\b|class\s*10)/i.test(line)) {
        const m = line.match(/(\d{2,3}(?:\.\d+)?)\s*%/);
        if (m) {
          const v = parseFloat(m[1]);
          if (v >= 50 && v <= 100) { tenthPercent = v; break; }
        }
      }
    }
  }

  // ── 9. 12th % ────────────────────────────────────────────────────────────────
  // Same two-pass approach as 10th
  let twelfthPercent = 0;

  const twelfthPatterns = [
    /(?:12th|hsc|xii(?:th)?|intermediate|class\s*(?:xii\b|12))[^\d]*(\d{2,3}(?:\.\d+)?)\s*%?/i,
    /(?:higher\s*secondary|senior\s*secondary)[^\d]*(\d{2,3}(?:\.\d+)?)\s*%/i,
  ];
  for (const pat of twelfthPatterns) {
    const m = joined.match(pat);
    if (m) {
      const v = parseFloat(m[1]);
      if (v >= 50 && v <= 100) { twelfthPercent = v; break; }
    }
  }

  if (!twelfthPercent) {
    const eduLines = getSectionLines(lines, 'education', 'academics', 'academic details', 'academic');
    for (const line of eduLines) {
      if (/(?:intermediate|12th|hsc|higher\s*secondary|senior\s*secondary|class\s*xii|class\s*12|junior\s*college|jr\.?\s*college)/i.test(line)) {
        const m = line.match(/(\d{2,3}(?:\.\d+)?)\s*%/);
        if (m) {
          const v = parseFloat(m[1]);
          if (v >= 50 && v <= 100) { twelfthPercent = v; break; }
        }
      }
    }
  }

  // ── 10. About / Summary ──────────────────────────────────────────────────────
  let about = '';
  const aboutLines = getSectionLines(lines, 'about', 'about me', 'summary', 'objective', 'profile', 'career objective');
  if (aboutLines.length > 0) about = aboutLines.join(' ').trim();

  // ── 11. Projects ──────────────────────────────────────────────────────────────
  // FIX: Resume lines often look like:
  //   "Placement & Internship Tracker :    Jan 2026 - Present"
  // The date suffix was causing the whole line to fail the isTitle check
  // (because it contains digits). We now strip trailing date ranges from the
  // candidate title before deciding whether it is a project title.
  const projects = [];
  const projLines = getSectionLines(lines, 'projects', 'project');

  if (projLines.length > 0) {
    const DATE_SUFFIX_RE = /[\s:–\-]+(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\.?\s+)?\d{4}\s*[-–]\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\.?\s+\d{4}|Present)[\s.]*$/i;
    const REJECT_PROJ_TITLE = /(?:nagar|road|street|dist\b|pin\b|hyderabad|chennai|bangalore|mumbai|delhi|andhra|telangana|pradesh|chittoor|guntur|vijayawada|vizag|coimbatore|kochi|pune|kolkata|@|gmail|yahoo|linkedin|github|https?:|www\.)/i;

    let current = null;

    for (const line of projLines) {
      // Detect any bullet character (•, -, *, ·, ▪, ◦, or unicode variants)
      const isBullet = /^[\-•\*·▪◦➢➤▶→‣⁃]/.test(line);
      const isTechPrefix = /^(?:tech(?:nologies)?|stack|tools?|link|url)\s*[:\-]/i.test(line);

      // Extract start/end dates
      let startDate = '', endDate = '';
      const dateRangeM = line.match(/(?:((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\.?\s+\d{4}))\s*[-–]\s*((?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\.?\s+\d{4})|Present)/i);
      if (dateRangeM) {
        startDate = dateRangeM[1]?.trim() || '';
        endDate = dateRangeM[2]?.trim() || '';
      }

      // Strip bullet prefix and trailing date to get the clean candidate title
      const cleanLine = line.replace(/^[\-•\*·▪◦➢➤▶→‣⁃]\s*/, '').replace(DATE_SUFFIX_RE, '').trim();

      let isTitle = false;
      if (!isTechPrefix && !REJECT_PROJ_TITLE.test(cleanLine) && cleanLine.length >= 3 && cleanLine.length <= 150) {
        if (!isBullet) {
          // Non-bullet line starting with capital = title
          isTitle = /^[A-Z]/.test(cleanLine);
        } else {
          // Bullet line is a title ONLY if it has a date range on the same line
          // OR it ends with a colon ("Project Name :")
          // This prevents description sentences from being treated as titles
          if (dateRangeM || /:\s*$/.test(line.replace(DATE_SUFFIX_RE, ''))) {
            isTitle = /^[A-Za-z]/.test(cleanLine);
          }
        }
      }

      if (isTitle && cleanLine.split(/\s+/).length >= 1) {
        if (current) projects.push(current);

        let projTitle = cleanLine.replace(/:\s*$/, '').trim();
        let inlineTech = [];

        if (projTitle.includes(' | ')) {
          const pipeIdx = projTitle.indexOf(' | ');
          const techPart = projTitle.slice(pipeIdx + 3).trim();
          projTitle = projTitle.slice(0, pipeIdx).trim();
          if (/,/.test(techPart) || COMMON_SKILLS.some(s => new RegExp(`\\b${s.replace(/[.+]/g, '\\$&')}\\b`, 'i').test(techPart))) {
            inlineTech = techPart.split(/[,;]/).map(s => s.trim()).filter(Boolean);
          } else {
            projTitle = cleanLine.replace(/:\s*$/, '').trim();
          }
        }

        current = {
          title: projTitle,
          description: '',
          techStack: inlineTech,
          link: '',
          startDate,
          endDate,
          impact: '',
        };
      } else if (current) {
        if (isTechPrefix) {
          const techM = line.match(/^(?:tech(?:nologies)?|stack|tools?)\s*[:\-]\s*(.+)/i);
          if (techM) {
            current.techStack = techM[1].split(/[,;]/).map(s => s.trim()).filter(Boolean);
          }
        } else if (/^(?:link|url|github)\s*[:\-]\s*/i.test(line)) {
          current.link = line.replace(/^(?:link|url|github)\s*[:\-]\s*/i, '').trim();
        } else if (isBullet || line.length > 5) {
          const desc = line.replace(/^[-•]\s*/, '').trim();
          if (!DATE_SUFFIX_RE.test(desc) && desc.length > 5) {
            current.description += (current.description ? ' ' : '') + desc;
          }
          if (current.techStack.length === 0) {
            COMMON_SKILLS.forEach(s => {
              const r = new RegExp(`\\b${s.replace(/[.+]/g, '\\$&')}\\b`, 'i');
              if (r.test(line) && !current.techStack.includes(s)) current.techStack.push(s);
            });
          }
        }
      }
    }
    if (current) projects.push(current);
  }

  // ── 12. Certifications ────────────────────────────────────────────────────────
  const certifications = [];
  const certLines = getSectionLines(lines, 'certifications', 'certification', 'courses', 'course', 'certificates');
  for (const line of certLines) {
    if (line.length < 4) continue;
    const parts = line.split(/\s*[|]\s*/);
    const certName = parts[0]?.replace(/^[-•]\s*/, '').trim();
    if (!certName) continue;
    const dateM = line.match(/(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\s+20\d{2}|\d{4}/i);
    certifications.push({
      name: certName,
      issuer: parts[1]?.trim() || '',
      issueDate: dateM?.[0] || parts[2]?.trim() || '',
      expiryDate: '',
      credentialId: '',
      url: '',
    });
  }

  // ── 13. Work Experience ───────────────────────────────────────────────────────
  const workExperience = [];
  const workLines = getSectionLines(lines, 'work experience', 'experience', 'internship', 'internships', 'employment', 'professional experience', 'work history');
  if (workLines.length > 0) {
    let current = null;
    for (const line of workLines) {
      const isPipeLine = line.includes(' | ') && !line.startsWith('-') && !line.startsWith('•');
      const isBulletLine = line.startsWith('-') || line.startsWith('•');

      if (isPipeLine) {
        if (current) workExperience.push(current);
        const parts = line.split(/\s*\|\s*/);
        const dateRangeM = line.match(/((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\s+20\d{2})\s*[-–]\s*((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\s+20\d{2}|Present)/i);
        current = {
          role: parts[0]?.trim() || '',
          company: parts[1]?.trim() || '',
          type: /intern/i.test(parts[0] || '') ? 'Internship' : 'Full Time',
          startDate: dateRangeM?.[1] || '',
          endDate: dateRangeM?.[2] || '',
          current: /present/i.test(dateRangeM?.[2] || ''),
          description: '',
          location: '',
        };
      } else if (current && isBulletLine) {
        const desc = line.replace(/^[-•]\s*/, '').trim();
        current.description += (current.description ? ' ' : '') + desc;
      } else if (!current && !isBulletLine && line.length > 5) {
        if (current) workExperience.push(current);
        current = {
          role: line, company: '', type: 'Internship',
          startDate: '', endDate: '', current: false,
          description: '', location: '',
        };
      }
    }
    if (current) workExperience.push(current);
  }

  console.log(`[Resume] Extracted → name:"${name}" dept:"${department}" cgpa:${cgpa} batch:"${batch}" 10th:${tenthPercent} 12th:${twelfthPercent} phone:"${phone}" projects:${projects.length} certs:${certifications.length} work:${workExperience.length} about:${about.length > 0}`);

  return {
    name, email, phone, linkedin, github,
    department, cgpa, batch,
    tenthPercent, twelfthPercent,
    about, projects, certifications, workExperience,
  };
}

// ── GET /api/resume ────────────────────────────────────────────────────────────
router.get('/', authMiddleware, async (req, res) => {
  try {
    const resume = await Resume.findOne({ userId: req.user.id });
    res.json(resume || null);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/resume (upload OR replace) ──────────────────────────────────────
router.post('/', authMiddleware, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const fileName = req.file.originalname;
    const fileUrl = `/uploads/${req.file.filename}`;
    const ext = path.extname(fileName).toLowerCase();
    const filePath = req.file.path;

    // 1. Extract text
    const text = await extractTextFromFile(filePath, ext);
    if (!text || text.length < 30) {
      console.warn('[Resume] Very little text extracted — may be image-based or empty');
    }

    // 2. Extract all data
    const extractedSkills = extractSkillsFromText(text);
    const extractedProfile = extractFullProfile(text);

    // 3. Check if replacing an existing resume
    const existing = await Resume.findOne({ userId: req.user.id });
    const isReplacing = !!existing;

    // Delete old physical file
    if (isReplacing) {
      const oldPath = path.join(__dirname, '..', existing.fileUrl);
      if (fs.existsSync(oldPath)) { try { fs.unlinkSync(oldPath); } catch { } }
    }

    // 4. Save/update Resume document
    let saved;
    if (isReplacing) {
      existing.fileName = fileName;
      existing.fileUrl = fileUrl;
      existing.extractedSkills = extractedSkills;
      saved = await existing.save();
    } else {
      saved = await new Resume({ userId: req.user.id, fileName, fileUrl, extractedSkills }).save();
    }

    // 5. Update User document
    const userDoc = await User.findById(req.user.id);
    if (userDoc) {
      userDoc.resumeUrl = fileUrl;

      const fill = (field, value) => {
        if (value === undefined || value === null) return;
        if (value === '' && typeof value === 'string') return;
        if (value === 0 && typeof value === 'number') {
          // If the DB has an invalid value (like 202% from a past bug), overwrite it with 0
          if (userDoc[field] && userDoc[field] <= 100) return;
        }
        userDoc[field] = value;
      };

      fill('name', extractedProfile.name);
      fill('phone', extractedProfile.phone);
      fill('linkedin', extractedProfile.linkedin);
      fill('github', extractedProfile.github);
      fill('department', extractedProfile.department);
      fill('cgpa', extractedProfile.cgpa);
      fill('batch', extractedProfile.batch);
      fill('about', extractedProfile.about);
      fill('tenthPercent', extractedProfile.tenthPercent);
      fill('twelfthPercent', extractedProfile.twelfthPercent);

      if (extractedSkills.length > 0) userDoc.skills = extractedSkills;
      if (extractedProfile.projects.length > 0) userDoc.projects = extractedProfile.projects;
      if (extractedProfile.certifications.length > 0) userDoc.certifications = extractedProfile.certifications;
      if (extractedProfile.workExperience.length > 0) userDoc.workExperience = extractedProfile.workExperience;

      await userDoc.save();
      console.log(`[Resume] User ${isReplacing ? 'replaced' : 'filled'}: name="${userDoc.name}" skills=${userDoc.skills.length} projects=${userDoc.projects.length} certs=${userDoc.certifications.length} work=${userDoc.workExperience.length} 10th=${userDoc.tenthPercent} 12th=${userDoc.twelfthPercent}`);
    }

    res.status(201).json({
      ...saved.toObject(),
      extractedSkills,
      extractedProfile,
    });
  } catch (err) {
    console.error('[Resume] POST error:', err);
    res.status(500).json({ message: err.message });
  }
});

// ── DELETE /api/resume ─────────────────────────────────────────────────────────
router.delete('/', authMiddleware, async (req, res) => {
  try {
    const resume = await Resume.findOne({ userId: req.user.id });
    if (!resume) return res.status(404).json({ message: 'No resume found' });

    const filePath = path.join(__dirname, '..', resume.fileUrl);
    if (fs.existsSync(filePath)) { try { fs.unlinkSync(filePath); } catch { } }

    await Resume.deleteOne({ userId: req.user.id });

    await User.findByIdAndUpdate(req.user.id, {
      $set: {
        resumeUrl: '', name: '', phone: '', linkedin: '', github: '',
        department: '', cgpa: 0, batch: '', about: '',
        tenthPercent: 0, twelfthPercent: 0,
        skills: [], projects: [], certifications: [], workExperience: [],
      }
    });

    console.log(`[Resume] Deleted and cleared all resume data for user ${req.user.id}`);
    res.json({ message: 'Resume deleted and profile cleared' });
  } catch (err) {
    console.error('[Resume] DELETE error:', err);
    res.status(500).json({ message: err.message });
  }
});

// Multer error handler
router.use((err, req, res, next) => {
  if (err) return res.status(400).json({ message: err.message });
  next();
});

module.exports = router;