import axios from "axios";
export const deleteItem = (id) => instance.delete(`/items/${id}/`);

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api",
});

// No dedicated /stats/ endpoint on the backend — compute it from the three lists.
export const getStats = async () => {
  const [items, notices, clubs] = await Promise.all([
    instance.get("/items/"),
    instance.get("/notices/"),
    instance.get("/clubs/"),
  ]);
  const data = {
    lost: items.data.filter((i) => i.status === "lost" && !i.resolved).length,
    found: items.data.filter((i) => i.status === "found" && !i.resolved).length,
    notices: notices.data.length,
    clubs: clubs.data.length,
  };
  return { data };
};

export const getItems = (status) =>
  instance.get("/items/", { params: status ? { status } : {} });

// category is now sent as-is — backend should only auto-assign when it's blank.
export const createItem = (data) => instance.post("/items/", data);
export const resolveItem = (id) => instance.patch(`/items/${id}/resolve/`);

export const getMatches = (id) => instance.get(`/items/${id}/matches/`);

export const getNotices = () => instance.get("/notices/");
export const createNotice = (data) => instance.post("/notices/", data);

export const getClubs = () => instance.get("/clubs/");
export const createClub = (data) => instance.post("/clubs/", data);