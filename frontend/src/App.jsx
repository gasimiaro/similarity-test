import { useEffect, useState } from "react";
import { submitIdea, fetchIdeas, decryptIdea } from "./api";

export default function App() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [result, setResult] = useState(null);
  const [ideas, setIdeas] = useState([]);
  const [decrypted, setDecrypted] = useState("");

  useEffect(() => {
    loadIdeas();
  }, []);

  async function loadIdeas() {
    const data = await fetchIdeas();
    setIdeas(data);
  }

  async function submit() {
    const res = await submitIdea({ title, description });
    setResult(res);
    loadIdeas();
  }

  async function decrypt(id) {
    const key = window.prompt("Entrer la clé de déchiffrement");
    if (!key) return;

    const res = await decryptIdea(id, key);
    if (res.description) {
      setDecrypted(`${ideas.find(i => i.id === id).title}: ${res.description}`);
    } else {
      alert("Clé invalide");
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Déposer une idée</h2>

      <input
        placeholder="Titre"
        value={title}
        onChange={e => setTitle(e.target.value)}
      /><br /><br />

      <textarea
        placeholder="Description"
        value={description}
        onChange={e => setDescription(e.target.value)}
      /><br /><br />

      <button onClick={submit}>Envoyer</button>

      {result && (
        <>
          <p>Similarité max : {result.similarity}%</p>
          <p>Clé de déchiffrement :</p>
          <code>{result.decryptionKey}</code>
        </>
      )}

      <hr />

      <h3>Idées enregistrées</h3>

      <ul>
        {ideas.map(idea => (
          <li key={idea.id}>
            <b>{idea.title}</b>
            <button onClick={() => decrypt(idea.id)}>
              Déchiffrer
            </button>
          </li>
        ))}
      </ul>

      {decrypted && (
        <>
          <h4>Description déchiffrée</h4>
          <p>{decrypted}</p>
        </>
      )}
    </div>
  );
}
