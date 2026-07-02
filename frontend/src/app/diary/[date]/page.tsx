"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/useAuth";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit3, CircleUserRound } from "lucide-react";
import { toast } from "sonner";

// TipTap Editor
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

export default function DiaryEntryPage({ params }: { params: Promise<{ date: string }> }) {
  const router = useRouter();
  const { user } = useAuth();
  const resolvedParams = use(params);
  const dateStr = resolvedParams.date;
  
  const [mood, setMood] = useState<number | null>(null);
  const [aiPrompt, setAiPrompt] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);

  const editor = useEditor({
    extensions: [StarterKit],
    content: '',
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose-base lg:prose-lg xl:prose-2xl m-5 focus:outline-none min-h-[300px]',
      },
    },
  });

  useEffect(() => {
    if (!user) return;
    fetch(`/api/diary/${dateStr}/`)
      .then(res => res.json())
      .then(data => {
        if (data.status === "success" || data.content !== undefined) {
          const entry = data.data || data;
          setMood(entry.mood);
          setAiPrompt(entry.ai_reflection_prompt);
          if (editor && !editor.isDestroyed) {
             editor.commands.setContent(entry.content);
          }
        }
      });
  }, [user, dateStr, editor]);

  const handleSave = async () => {
    if (!editor) return;
    const content = editor.getHTML();
    
    // Check if it exists to do POST vs PUT
    const checkRes = await fetch(`/api/diary/${dateStr}/`);
    const method = checkRes.status === 200 ? "PUT" : "POST";
    
    const res = await fetch(method === "POST" ? "/api/diary/" : `/api/diary/${dateStr}/`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: dateStr,
        content: content,
        mood: mood,
        // tags could be added here
      })
    });
    
    if (res.ok) {
        toast.success("Entry saved successfully!");
    } else {
        toast.error("Failed to save entry");
    }
  };

  const generateAIPrompt = async () => {
      setIsGenerating(true);
      try {
          const res = await fetch("/api/diary/ai-prompt/", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ date: dateStr })
          });
          const data = await res.json();
          if (res.ok) {
              const prompt = data.data?.prompt || data.prompt || "";
              setAiPrompt(prompt);
              if (editor && prompt) {
                  // Insert blockquote into editor
                  editor.commands.insertContent(`<blockquote>${prompt}</blockquote><p></p>`);
                  editor.commands.focus();
              }
          } else {
              toast.error(data.message || "Could not generate prompt. Complete some tasks first!");
          }
      } catch (e) {
          toast.error("Failed to reach AI service.");
      }
      setIsGenerating(false);
  };

  const getWordCount = () => {
    if (!editor) return 0;
    const text = editor.getText();
    return text.trim() ? text.trim().split(/\s+/).length : 0;
  };

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6">
      <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => router.push("/diary")}>
                  <ArrowLeft className="w-5 h-5" />
              </Button>
              <h1 className="text-2xl font-bold tracking-tight">Entry for {new Date(dateStr).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'})}</h1>
          </div>
          <div className="flex gap-2">
              <Button onClick={handleSave}>Save Entry</Button>
          </div>
      </div>

      <div className="flex gap-4 items-center glass-card p-4 rounded-xl">
          <span className="font-semibold text-sm">How was your day?</span>
          <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(m => (
                  <button 
                      key={m}
                      onClick={() => setMood(m)}
                      className={`text-2xl hover:scale-110 transition-transform ${mood === m ? 'scale-125 saturate-150' : 'opacity-50 grayscale'}`}
                  >
                      {m === 1 && "😞"}
                      {m === 2 && "😐"}
                      {m === 3 && "🙂"}
                      {m === 4 && "😊"}
                      {m === 5 && "🤩"}
                  </button>
              ))}
          </div>
          
          <div className="ml-auto">
             <Button variant="secondary" onClick={generateAIPrompt} disabled={isGenerating}>
               <CircleUserRound className="w-4 h-4 mr-2 text-primary" />
                 {isGenerating ? "Gemini is reflecting..." : "Get AI Prompt"}
             </Button>
          </div>
      </div>

      <div className="glass-card rounded-xl overflow-hidden flex flex-col items-stretch border min-h-[500px]">
          {/* Main Editor */}
          <div className="flex-1 w-full bg-background/50">
             <EditorContent editor={editor} className="p-4" />
          </div>
          
          <div className="bg-muted p-2 text-xs text-muted-foreground flex justify-between items-center px-4 border-t">
              <span>Auto-calculating word count...</span>
              <span>{getWordCount()} words</span>
          </div>
      </div>
    </div>
  );
}
