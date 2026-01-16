const API = "http://localhost:3001";

export async function submitIdea(data) {
  const res = await fetch(`${API}/ideas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchIdeas() {
  const res = await fetch(`${API}/ideas`);
  return res.json();
}

export async function decryptIdea(id, key) {
  const res = await fetch(`${API}/ideas/${id}/decrypt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key }),
  });
  return res.json();
}
