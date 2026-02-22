import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { motion } from "framer-motion";

const supabaseUrl = "https://YOUR_PROJECT_ID.supabase.co";
const supabaseAnon = "YOUR_ANON_KEY";
const supabase = createClient(supabaseUrl, supabaseAnon);

export default function App() {
  const [pastes, setPastes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchPastes();
  }, []);

  async function fetchPastes() {
    const { data } = await supabase
      .from("pastes")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setPastes(data);
  }

  async function createPaste() {
    if (!content.trim()) return;
    await supabase.from("pastes").insert([{ title, content }]);
    setTitle("");
    setContent("");
    fetchPastes();
  }

  return (
    <div className="min-h-screen bg-black text-red-500 p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="bg-zinc-950 border border-red-900 rounded-2xl p-4 space-y-3">
          <h2 className="text-xl font-semibold text-red-600">Lunar Client</h2>
          <input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-black border border-red-900 p-2 rounded"
          />
          <textarea
            placeholder="Paste your text here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-black border border-red-900 p-2 rounded h-40"
          />
          <button
            onClick={createPaste}
            className="w-full bg-red-700 hover:bg-red-600 p-2 rounded"
          >
            Create Paste
          </button>
        </div>
      </motion.div>

      <motion.div className="md:col-span-2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="bg-zinc-950 border border-red-900 rounded-2xl p-4">
          <h2 className="text-xl font-semibold text-red-600 mb-3">Public Pastes</h2>
          <div className="space-y-2 max-h-[70vh] overflow-y-auto">
            {pastes.map((p) => (
              <div
                key={p.id}
                onClick={() => setSelected(p)}
                className="p-3 rounded-xl bg-black hover:bg-red-950 cursor-pointer border border-red-900"
              >
                <div className="font-medium text-red-500">{p.title || "Untitled"}</div>
                <div className="text-xs text-red-900">
                  {new Date(p.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {selected && (
          <div className="mt-4 bg-zinc-950 border border-red-900 rounded-2xl p-4">
            <h3 className="text-lg font-semibold text-red-600">{selected.title}</h3>
            <pre className="whitespace-pre-wrap bg-black p-3 rounded-xl text-sm border border-red-900">
              {selected.content}
            </pre>
            <button
              onClick={() => navigator.clipboard.writeText(selected.content)}
              className="bg-red-700 hover:bg-red-600 p-2 rounded mt-2"
            >
              Copy
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}