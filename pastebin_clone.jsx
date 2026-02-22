import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { createClient } from "@supabase/supabase-js";

// 🔴 Supabase config (replace with your keys)
const supabaseUrl = "https://YOUR_PROJECT_ID.supabase.co";
const supabaseAnon = "YOUR_ANON_KEY";
const supabase = createClient(supabaseUrl, supabaseAnon);

export default function LunarPaste() {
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
    const { error } = await supabase.from("pastes").insert([
      {
        title: title || "Untitled",
        content,
      },
    ]);
    if (!error) {
      setTitle("");
      setContent("");
      fetchPastes();
    }
  }

  return (
    <div className="min-h-screen bg-black text-red-500 p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Create */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="bg-zinc-950 border-red-900">
          <CardContent className="p-4 space-y-3">
            <h2 className="text-xl font-semibold text-red-600">Lunar Client</h2>
            <Input
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-black border-red-900"
            />
            <Textarea
              placeholder="Paste your text here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="bg-black border-red-900 h-40"
            />
            <Button onClick={createPaste} className="w-full bg-red-700 hover:bg-red-600">
              Create Paste
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      {/* List */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="md:col-span-2"
      >
        <Card className="bg-zinc-950 border-red-900">
          <CardContent className="p-4">
            <h2 className="text-xl font-semibold text-red-600 mb-3">Public Pastes</h2>
            <div className="space-y-2 max-h-[70vh] overflow-y-auto">
              {pastes.length === 0 && (
                <p className="text-red-900">No pastes yet</p>
              )}
              {pastes.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelected(p)}
                  className="p-3 rounded-xl bg-black hover:bg-red-950 cursor-pointer border border-red-900"
                >
                  <div className="font-medium text-red-500">{p.title}</div>
                  <div className="text-xs text-red-900">
                    {new Date(p.created_at).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {selected && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4"
          >
            <Card className="bg-zinc-950 border-red-900">
              <CardContent className="p-4 space-y-3">
                <h3 className="text-lg font-semibold text-red-600">{selected.title}</h3>
                <pre className="whitespace-pre-wrap bg-black p-3 rounded-xl text-sm border border-red-900">
                  {selected.content}
                </pre>
                <Button
                  onClick={() => navigator.clipboard.writeText(selected.content)}
                  className="bg-red-700 hover:bg-red-600"
                >
                  Copy
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
