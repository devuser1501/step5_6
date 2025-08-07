"use client";

import { useState } from "react";
import { X } from "lucide-react";

export default function QuestionModal({
  open,
  items,
  onSave
}: {
  open: boolean;
  items: string[];
  onSave: (txt: string) => void;
}) {
  const [text, setText] = useState("");
  
  if (!open) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold">Questions for the signing day</h3>
          <button onClick={() => onSave("")}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 space-y-4">
          <p className="text-sm">
            You marked <strong>{items.length}</strong> sections as "Need to Ask".  
            Feel free to write your questions below.
          </p>
          <ul className="list-disc list-inside text-sm text-gray-700">
            {items.map(t => <li key={t}>{t}</li>)}
          </ul>
          <textarea
            className="w-full border rounded p-2 text-sm"
            rows={4}
            value={text}
            onChange={e => setText(e.target.value)}
            maxLength={500}
            placeholder="Write your questions here..."
          />
          <button
            className="w-full bg-emerald-600 text-white py-2 rounded-lg disabled:opacity-60"
            disabled={!text.trim()}
            onClick={() => onSave(text.trim())}
          >
            Save Questions
          </button>
        </div>
      </div>
    </div>
  );
} 