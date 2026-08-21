const USE_REAL_API = false;

import * as real from "./client.js";
import * as mock from "./mockClient.js";

const api = USE_REAL_API ? real : mock;

export const {
  getStats, getItems, createItem, resolveItem, deleteItem, getMatches,
  getNotices, createNotice, getClubs, createClub,
} = api;