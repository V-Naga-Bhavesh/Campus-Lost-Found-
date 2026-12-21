import sampleItems from '../data/sampleItems';

const STORAGE_KEY = 'campus_lost_and_found_items';

function getItemTimestamp(item) {
  if (item.createdAt) {
    const ts = Date.parse(item.createdAt);
    if (!Number.isNaN(ts)) return ts;
  }
  if (item.date) {
    const ts = Date.parse(item.date);
    if (!Number.isNaN(ts)) return ts;
  }
  return 0;
}

export function sortItemsByNewest(items) {
  return [...items].sort((a, b) => getItemTimestamp(b) - getItemTimestamp(a));
}

export function getItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleItems));
      return sortItemsByNewest(sampleItems);
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleItems));
      return sortItemsByNewest(sampleItems);
    }
    return sortItemsByNewest(parsed);
  } catch (error) {
    console.error('Failed to read items from localStorage:', error);
    return sortItemsByNewest(sampleItems);
  }
}

function persistItems(items) {
  const sorted = sortItemsByNewest(items);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sorted));
  } catch (error) {
    console.error('Failed to write items to localStorage:', error);
    throw new Error('Could not save changes. Browser storage may be full or disabled.');
  }
  return sorted;
}

export function saveItem(itemData) {
  const existingItems = getItems();

  const newItem = {
    id: `item-${Date.now()}`,
    name: itemData.name.trim(),
    category: itemData.category,
    description: itemData.description.trim(),
    status: itemData.status, // 'lost' or 'found'
    location: itemData.location.trim(),
    date: itemData.date,
    contact: itemData.contact.trim(),
    reportedBy: (itemData.reportedBy || '').trim().toLowerCase(),
    claimed: false,
    claimRequests: [],
    createdAt: new Date().toISOString(),
  };

  persistItems([newItem, ...existingItems]);
  return newItem;
}

export function getItemById(id) {
  if (!id) return null;
  return getItems().find((item) => item.id === id) || null;
}

export function updateItem(id, updates) {
  const items = getItems();
  let updatedItem = null;

  const nextItems = items.map((item) => {
    if (item.id === id) {
      updatedItem = { ...item, ...updates };
      return updatedItem;
    }
    return item;
  });

  if (!updatedItem) return null;
  persistItems(nextItems);
  return updatedItem;
}

export function deleteItem(id) {
  const items = getItems();
  const nextItems = items.filter((item) => item.id !== id);
  if (nextItems.length === items.length) return false;
  persistItems(nextItems);
  return true;
}

export function submitClaimRequest(itemId, { studentEmail, studentName, proof }) {
  const item = getItemById(itemId);
  if (!item) throw new Error('Item not found.');

  const cleanEmail = (studentEmail || '').trim().toLowerCase();
  const existingClaims = item.claimRequests || [];

  if (existingClaims.some((req) => req.studentEmail.toLowerCase() === cleanEmail)) {
    throw new Error('You have already submitted a claim request for this item.');
  }

  const newRequest = {
    id: `claim-${Date.now()}`,
    studentEmail: cleanEmail,
    studentName: studentName || cleanEmail,
    proof: proof.trim(),
    status: 'pending', // 'pending' | 'approved' | 'rejected'
    createdAt: new Date().toISOString(),
  };

  return updateItem(itemId, {
    claimRequests: [newRequest, ...existingClaims],
  });
}

export function reviewClaimRequest(itemId, requestId, decision) {
  const item = getItemById(itemId);
  if (!item) return null;

  const updatedClaims = (item.claimRequests || []).map((req) => {
    if (req.id === requestId) {
      return { ...req, status: decision, reviewedAt: new Date().toISOString() };
    }
    if (decision === 'approved' && req.status === 'pending') {
      return { ...req, status: 'rejected', reviewedAt: new Date().toISOString() };
    }
    return req;
  });

  return updateItem(itemId, {
    claimRequests: updatedClaims,
    claimed: decision === 'approved' ? true : item.claimed,
  });
}

export function getClaimRequestsByStudent(email) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!cleanEmail) return [];

  const results = [];
  getItems().forEach((item) => {
    (item.claimRequests || []).forEach((request) => {
      if (request.studentEmail.toLowerCase() === cleanEmail) {
        results.push({ item, request });
      }
    });
  });

  return results.sort(
    (a, b) => Date.parse(b.request.createdAt) - Date.parse(a.request.createdAt)
  );
}

export function resetStorage() {
  persistItems(sampleItems);
  return sortItemsByNewest(sampleItems);
}