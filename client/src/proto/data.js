/**
 * Sample data for the admin prototype. Nothing here talks to the server.
 * Everything is derived from one deterministic list of cases so the overview,
 * queue and detail screens always agree with each other.
 */

export const NOW = Date.now();
const H = 3600 * 1000;
export const hoursAgo = (h) => NOW - h * H;

// ---- Departments (name in both languages) -------------------------------------------------
export const DEPARTMENTS = [
  { id: 'water', en: 'Water supply', ne: 'खानेपानी' },
  { id: 'electricity', en: 'Electricity', ne: 'विद्युत' },
  { id: 'roads', en: 'Roads and transport', ne: 'सडक तथा यातायात' },
  { id: 'sanitation', en: 'Environment and sanitation', ne: 'वातावरण तथा सरसफाइ' },
  { id: 'ward', en: 'Ward office', ne: 'वडा कार्यालय' },
  { id: 'health', en: 'Health services', ne: 'स्वास्थ्य सेवा' },
  { id: 'education', en: 'Education', ne: 'शिक्षा' },
  { id: 'social', en: 'Social welfare', ne: 'सामाजिक कल्याण' },
  { id: 'disaster', en: 'Disaster management', ne: 'विपद् व्यवस्थापन' },
  { id: 'digital', en: 'Digital services', ne: 'डिजिटल सेवा' },
  { id: 'land', en: 'Land and survey', ne: 'भूमि तथा नापी' },
];

// ---- Categories: each one has a department it routes to and an SLA in hours --------------
export const CATEGORIES = [
  { id: 'drinking_water', en: 'Drinking water', ne: 'खानेपानी', dept: 'water', sla: 48 },
  { id: 'electricity', en: 'Electricity', ne: 'विद्युत', dept: 'electricity', sla: 72 },
  { id: 'roads', en: 'Roads and infrastructure', ne: 'सडक तथा पूर्वाधार', dept: 'roads', sla: 120 },
  { id: 'transport', en: 'Transport', ne: 'यातायात', dept: 'roads', sla: 120 },
  { id: 'waste', en: 'Waste and sanitation', ne: 'फोहोर तथा सरसफाइ', dept: 'sanitation', sla: 72 },
  { id: 'ward_services', en: 'Ward services', ne: 'वडा सेवा', dept: 'ward', sla: 96 },
  { id: 'health', en: 'Health services', ne: 'स्वास्थ्य सेवा', dept: 'health', sla: 72 },
  { id: 'education', en: 'Education', ne: 'शिक्षा', dept: 'education', sla: 168 },
  { id: 'social_security', en: 'Social security', ne: 'सामाजिक सुरक्षा', dept: 'social', sla: 168 },
  { id: 'disaster', en: 'Disaster relief', ne: 'विपद् राहत', dept: 'disaster', sla: 24 },
  { id: 'online', en: 'Online services', ne: 'अनलाइन सेवा', dept: 'digital', sla: 72 },
  { id: 'land', en: 'Land and survey', ne: 'भूमि तथा नापी', dept: 'land', sla: 168 },
];

export const DISTRICTS = [
  { id: 'kathmandu', en: 'Kathmandu', ne: 'काठमाडौँ' },
  { id: 'lalitpur', en: 'Lalitpur', ne: 'ललितपुर' },
  { id: 'bhaktapur', en: 'Bhaktapur', ne: 'भक्तपुर' },
];

export const STATUSES = ['pending', 'in_progress', 'resolved', 'closed'];
export const PRIORITIES = ['urgent', 'high', 'medium', 'low'];
export const PRIORITY_RANK = { urgent: 4, high: 3, medium: 2, low: 1 };
export const STATUS_RANK = { pending: 1, in_progress: 2, resolved: 3, closed: 4 };

const CITIZENS = [
  ['Sita Sharma', 'सीता शर्मा'], ['Ram Bahadur Thapa', 'राम बहादुर थापा'], ['Anita Gurung', 'अनिता गुरुङ'],
  ['Bikash Shrestha', 'विकास श्रेष्ठ'], ['Pratima Tamang', 'प्रतिमा तामाङ'], ['Suresh Karki', 'सुरेश कार्की'],
  ['Maya Rai', 'माया राई'], ['Kiran Adhikari', 'किरण अधिकारी'], ['Sabina Magar', 'सबिना मगर'],
  ['Dipak Joshi', 'दीपक जोशी'], ['Laxmi Poudel', 'लक्ष्मी पौडेल'], ['Nabin Bhandari', 'नविन भण्डारी'],
];

// Subjects as citizens would actually write them: some English, some Nepali.
const TEMPLATES = [
  ['drinking_water', 'Brown, dirty water from the tap for three days', 'The tap water in our lane has been brown since Sunday. Children are getting stomach aches and we cannot drink or cook with it. Please test the supply and flush the line.', 'urgent'],
  ['electricity', 'Streetlights not working near the ward office', 'Six streetlights on the road between the ward office and the school have been off for two weeks. Women walking home in the evening do not feel safe.', 'high'],
  ['waste', 'Garbage not collected for a week', 'The collection truck has not come to our tole since last Tuesday. Bags are piling up beside the road and dogs are tearing them open.', 'medium'],
  ['roads', 'Large pothole on the main road causing accidents', 'A pothole about one metre wide has formed near the bus stop. Two motorcycles fell here this week. Please repair it before the rain.', 'high'],
  ['ward_services', 'नागरिकता प्रमाणपत्र सिफारिसमा ढिलाइ', 'म तीन हप्ताअघि वडा कार्यालयमा नागरिकता सिफारिसको लागि निवेदन दिएको थिएँ। अहिलेसम्म कुनै जानकारी आएको छैन।', 'medium'],
  ['health', 'Health post has run out of basic medicines', 'The health post in our ward has had no paracetamol or ORS for ten days. Elderly patients are being sent to the city hospital.', 'high'],
  ['education', 'School roof leaks during rain', 'Two classrooms in the government school flood whenever it rains. Classes for grades 4 and 5 are cancelled on those days.', 'medium'],
  ['waste', 'Illegal dumping beside the river', 'Trucks are dumping construction waste on the river bank at night. The water is already turning grey downstream.', 'high'],
  ['ward_services', 'Ward recommendation letter delayed', 'I applied for a recommendation letter for my scholarship. The deadline is next week and the office keeps asking me to return tomorrow.', 'high'],
  ['drinking_water', 'पानीको मुख्य पाइप फुटेर सडकमा बग्दै छ', 'हाम्रो टोलको मुख्य पाइप फुटेको दुई दिन भयो। सडकमा पानी जमेको छ र घरमा पानी आउँदैन।', 'urgent'],
  ['electricity', 'Power cut every evening between 6 and 8', 'The lights go out at the same time every day. Students cannot study and small shops lose customers.', 'medium'],
  ['roads', 'Footpath blocked by shop displays', 'Shops on the main street have extended their stalls over the footpath. Wheelchair users and parents with prams must walk on the road.', 'low'],
  ['transport', 'Bus stop shelter damaged and unsafe', 'The roof of the bus shelter near the market has half collapsed. Please remove it or repair it before someone is hurt.', 'medium'],
  ['social_security', 'सामाजिक सुरक्षा भत्ता दुई महिनादेखि आएन', 'मेरी आमाको वृद्ध भत्ता दुई महिनादेखि बैंकमा जम्मा भएको छैन। कृपया के समस्या हो जानकारी दिनुहोस्।', 'high'],
  ['disaster', 'Landslide risk above our houses', 'Cracks have appeared on the slope behind five houses after the last rain. We are afraid to sleep at night. Please send engineers to inspect.', 'urgent'],
  ['online', 'Online form portal rejects payment', 'I tried to pay the fee for a business licence three times. The money left my account but the portal shows unpaid.', 'high'],
  ['land', 'नापी अपोइन्टमेन्ट पाइएन', 'जग्गा नापीका लागि अनलाइन अपोइन्टमेन्ट लिन खोज्दा सधैँ "कुनै समय उपलब्ध छैन" भन्ने देखिन्छ।', 'low'],
  ['waste', 'Stray dogs gathering near the school gate', 'A pack of about eight dogs waits near the school gate in the mornings. Parents are worried about the younger children.', 'medium'],
  ['health', 'Ambulance did not arrive after two calls', 'My neighbour had chest pain and we called the ambulance number twice. We finally took him by taxi. Please explain what happened.', 'urgent'],
  ['education', 'Textbooks have not reached the school', 'Classes started a month ago but grade 8 still has no science textbooks. Students are sharing a single copy.', 'low'],
];

// Neighbourhoods so repeated complaint types read as different cases. Each belongs to one district.
const TOLES = [
  { en: 'Baneshwor', ne: 'बानेश्वर', district: 'kathmandu' }, { en: 'Kalanki', ne: 'कलंकी', district: 'kathmandu' },
  { en: 'Patan Dhoka', ne: 'पाटनढोका', district: 'lalitpur' }, { en: 'Suryabinayak', ne: 'सूर्यविनायक', district: 'bhaktapur' },
  { en: 'Chabahil', ne: 'चाबहिल', district: 'kathmandu' }, { en: 'Balkhu', ne: 'बल्खु', district: 'kathmandu' },
  { en: 'Koteshwor', ne: 'कोटेश्वर', district: 'kathmandu' }, { en: 'Thimi', ne: 'ठिमी', district: 'bhaktapur' },
  { en: 'Gwarko', ne: 'ग्वार्को', district: 'lalitpur' }, { en: 'Kirtipur', ne: 'कीर्तिपुर', district: 'kathmandu' },
];
const isNepali = (s) => /[ऀ-ॿ]/.test(s);

// Small seeded random generator so the data is the same on every reload.
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
export const dueAtFor = (c) => c.createdAt + catById[c.categoryId].sla * H;

function buildCases() {
  const r = rng(2026);
  const out = [];
  for (let i = 0; i < 90; i++) {
    const [categoryId, baseSubject, description, priority] = TEMPLATES[(i * 7) % TEMPLATES.length];
    const tole = TOLES[(i * 3 + Math.floor(i / 10)) % TOLES.length];
    const subject = `${baseSubject} (${isNepali(baseSubject) ? tole.ne : tole.en})`;
    const ageHours = Math.floor(Math.pow(r(), 1.35) * 30 * 24) + 1; // spread over 30 days, slightly more recent
    const createdAt = hoursAgo(ageHours);
    const roll = r();
    // Older cases are more likely to be finished, like a real queue.
    let status = 'pending';
    if (ageHours <= 24) status = roll < 0.6 ? 'pending' : 'in_progress';
    else if (ageHours <= 72) status = roll < 0.25 ? 'pending' : roll < 0.7 ? 'in_progress' : roll < 0.95 ? 'resolved' : 'closed';
    else status = roll < 0.08 ? 'pending' : roll < 0.22 ? 'in_progress' : roll < 0.8 ? 'resolved' : 'closed';
    const [nameEn, nameNe] = CITIZENS[(i * 5) % CITIZENS.length];
    const district = tole.district;
    const resolvedAt = status === 'resolved' || status === 'closed' ? createdAt + Math.min(ageHours - 1, 12 + Math.floor(r() * 72)) * H : null;
    const c = {
      id: `GRV-2026-${String(412 + (89 - i)).padStart(5, '0')}`,
      subject, description, categoryId, deptId: catById[categoryId].dept,
      priority: i % 9 === 4 ? (priority === 'low' ? 'medium' : priority) : priority,
      status, escalated: false, createdAt, resolvedAt, district, ward: 1 + ((i * 11) % 32),
      citizen: { nameEn, nameNe, phone: `98410${String(10000 + i * 37).slice(-5)}` },
      attachments: i % 3 === 0 ? [{ name: 'photo-1.jpg', size: '1.4 MB' }, { name: 'photo-2.jpg', size: '980 KB' }] : i % 5 === 0 ? [{ name: 'letter.pdf', size: '220 KB' }] : [],
      timeline: [],
    };
    c.escalated = status !== 'resolved' && status !== 'closed' && Date.now() > dueAtFor(c) && priority === 'urgent';
    c.timeline = buildTimeline(c, i);
    out.push(c);
  }
  return out.sort((a, b) => b.createdAt - a.createdAt);
}

function buildTimeline(c, i) {
  const t = [{ id: 't1', kind: 'system', at: c.createdAt, titleKey: 'tl.received', bodyKey: 'tl.filed' }];
  if (c.status !== 'pending') {
    t.push({ id: 't2', kind: 'status', at: c.createdAt + 5 * H, titleKey: 'tl.in_progress' });
    t.push({ id: 't3', kind: 'reply', at: c.createdAt + 6 * H, titleKey: 'tl.reply', body: 'We have shared your complaint with the department and a team will visit within the service time.' });
    if (i % 4 === 0) t.push({ id: 't4', kind: 'note', at: c.createdAt + 8 * H, titleKey: 'tl.note', body: 'Department contact confirmed. Waiting for the field team schedule.', internal: true });
  }
  if (c.status === 'resolved' && c.resolvedAt) t.push({ id: 't5', kind: 'status', at: c.resolvedAt, titleKey: 'tl.resolved', body: 'Work completed and checked.' });
  if (c.status === 'closed' && c.resolvedAt) t.push({ id: 't5', kind: 'status', at: c.resolvedAt, titleKey: 'tl.closed', body: 'No further action needed.' });
  return t;
}

export const INITIAL_CASES = buildCases();

// ---- helpers used by several screens ----------------------------------------------------
export const isOpen = (c) => c.status === 'pending' || c.status === 'in_progress';
export const isOverdue = (c) => isOpen(c) && Date.now() > dueAtFor(c);
export const catOf = (id) => catById[id];
export const deptOf = (id) => DEPARTMENTS.find((d) => d.id === id);
export const districtOf = (id) => DISTRICTS.find((d) => d.id === id);

/** Milliseconds left until the SLA is breached (negative when overdue). */
export const slaMsLeft = (c) => dueAtFor(c) - Date.now();

export function startOfToday() { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }

/** Daily received/resolved counts for the last `days` days (oldest first). */
export function dailySeries(cases, days = 30) {
  const start = startOfToday() - (days - 1) * 24 * H;
  const out = Array.from({ length: days }, (_, i) => ({ day: new Date(start + i * 24 * H), received: 0, resolved: 0 }));
  cases.forEach((c) => {
    const a = Math.floor((c.createdAt - start) / (24 * H));
    if (a >= 0 && a < days) out[a].received += 1;
    if (c.resolvedAt) { const b = Math.floor((c.resolvedAt - start) / (24 * H)); if (b >= 0 && b < days) out[b].resolved += 1; }
  });
  return out;
}

export const NOTIFICATIONS = [
  { id: 'n1', at: hoursAgo(0.4), text: 'Case escalated: no reply within the service time', caseIndex: 0 },
  { id: 'n2', at: hoursAgo(2), text: 'New urgent case received', caseIndex: 1 },
  { id: 'n3', at: hoursAgo(5), text: 'Citizen replied on a case in progress', caseIndex: 2 },
];
