import { recentItems, notices as initialNotices, clubs as initialClubs } from "../data/mockData";

const STORAGE_KEY = "lostfound_mock_state_v1";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn("Couldn't load saved mock data, starting fresh.", e);
  }
  return null;
}

const saved = loadState();

let items = saved?.items ?? [...recentItems];
let notices = saved?.notices ?? [...initialNotices];
let clubs = saved?.clubs ?? [...initialClubs];
let nextItemId = saved?.nextItemId ?? 4;
let nextNoticeId = saved?.nextNoticeId ?? 4;
let nextClubId = saved?.nextClubId ?? 4;

function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ items, notices, clubs, nextItemId, nextNoticeId, nextClubId })
    );
  } catch (e) {
    console.warn("Couldn't save mock data locally (possibly storage full).", e);
  }
}

const delay = (data) => new Promise((res) => setTimeout(() => res({ data }), 250));

function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const CATEGORY_KEYWORDS = {
  "Electronics": ["phone", "charger", "laptop", "earbud", "headphone", "cable", "powerbank"],
  "ID Card / Documents": ["id", "card", "license", "certificate", "passport"],
  "Books & Stationery": ["book", "notebook", "notes", "pen", "calculator"],
  "Clothing & Accessories": ["wallet", "bag", "jacket", "watch", "cap", "umbrella"],
};

function guessCategory(text) {
  const lower = text.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) return category;
  }
  return "Other";
}

function similarity(a, b) {
  const wordsA = new Set(`${a.title} ${a.description} ${a.location}`.toLowerCase().split(/\W+/).filter(Boolean));
  const wordsB = new Set(`${b.title} ${b.description} ${b.location}`.toLowerCase().split(/\W+/).filter(Boolean));
  const shared = [...wordsA].filter((w) => wordsB.has(w)).length;
  const union = new Set([...wordsA, ...wordsB]).size;
  return union === 0 ? 0 : (shared / union) * 100; // 0–100, matching real API's "confidence"
}

export const getStats = () =>
  delay({
    lost: items.filter((i) => i.status === "lost" && !i.resolved).length,
    found: items.filter((i) => i.status === "found" && !i.resolved).length,
    notices: notices.length,
    clubs: clubs.length,
  });

export const getItems = (status) =>
  delay(status ? items.filter((i) => i.status === status) : items);

export const createItem = async (data) => {
  let fields;
  let imageFile = null;
  if (data instanceof FormData) {
    fields = Object.fromEntries(data.entries());
    imageFile = data.get("image");
    if (imageFile) delete fields.image;
  } else {
    fields = data;
  }

  const imageDataUrl =
    imageFile instanceof Blob && imageFile.size > 0
      ? await fileToDataURL(imageFile)
      : null;

  const item = {
    ...fields,
    id: nextItemId++,
    // Respect a manually-chosen category; only auto-guess if left blank.
    category: fields.category || guessCategory(`${fields.title} ${fields.description}`),
    resolved: false,
    created_at: new Date().toISOString(),
    image: imageDataUrl,
  };
  items = [item, ...items];
  saveState();
  return delay(item);
};

export const resolveItem = (id) => {
  items = items.map((i) => (i.id === id ? { ...i, resolved: true } : i));
  saveState();
  return delay(items.find((i) => i.id === id));
};

// Matches real API shape: flat array of { item_id, title, description, location, status, confidence }
export const getMatches = (id) => {
  const item = items.find((i) => i.id === id);
  const opposite = item.status === "lost" ? "found" : "lost";
  const candidates = items.filter((i) => i.status === opposite && !i.resolved);
  const results = candidates
    .map((c) => ({
      item_id: c.id,
      title: c.title,
      description: c.description,
      location: c.location,
      status: c.status,
      confidence: Math.round(similarity(item, c) * 10) / 10,
    }))
    .filter((r) => r.confidence > 0)
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3);
  return delay(results);
};

export const getNotices = () => delay(notices);

export const createNotice = (data) => {
  const notice = { ...data, id: nextNoticeId++, posted_at: "Just now", pinned: false };
  notices = [notice, ...notices];
  saveState();
  return delay(notice);
};

export const getClubs = () => delay(clubs);

export const createClub = (data) => {
  const club = { ...data, id: nextClubId++ };
  clubs = [club, ...clubs];
  saveState();
  return delay(club);
};

export const deleteItem = (id) => {
  items = items.filter((i) => i.id !== id);
  saveState();
  return delay({ success: true });
};