"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, MessageCircle, Share2, MapPin, Plus, BadgeCheck, Send, Image } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, Reveal, StaggerList, StaggerItem } from "@/components/ui";
import { useAuth } from "@/lib/AuthContext";

const TAGS = ["All","#pestAlert","#wheat","#rice","#organicTips","#market","#soilHealth","#weather"];
const TAG_STYLE: Record<string,string> = {
  "#pestAlert":"badge-red","#organicTips":"badge-green","#market":"badge-amber",
  "#weather":"badge-sky","#wheat":"badge-gray","#rice":"badge-gray",
  "#soilHealth":"badge-green",
};

interface LocalPost {
  id: number;
  author: string;
  avatar: string;
  loc: string;
  verified: boolean;
  time: string;
  tag: string;
  likes: number;
  comments: number;
  content: string;
}

function timeAgo(iso: string) {
  const s = Math.floor((Date.now()-new Date(iso).getTime())/1000);
  if(s<3600) return `${Math.floor(s/60)}m ago`;
  if(s<86400) return `${Math.floor(s/3600)}h ago`;
  return `${Math.floor(s/86400)}d ago`;
}

export default function CommunityPage() {
  const { user } = useAuth();
  const [posts,     setPosts]     = useState<LocalPost[]>([]);
  const [activeTag, setActiveTag] = useState("All");
  const [liked,     setLiked]     = useState<number[]>([]);
  const [compose,   setCompose]   = useState(false);
  const [postText,  setPostText]  = useState("");
  const [postTag,   setPostTag]   = useState("#organicTips");

  const filtered = activeTag==="All" ? posts : posts.filter(p=>p.tag===activeTag);
  const toggle   = (id: number) => setLiked(l=>l.includes(id)?l.filter(x=>x!==id):[...l,id]);

  const handlePost = () => {
    if (!postText.trim()) return;
    const name    = user?.displayName || "Farmer";
    const avatar  = name.split(" ").map((w:string)=>w[0]).join("").toUpperCase().slice(0,2);
    const newPost: LocalPost = {
      id:       Date.now(),
      author:   name,
      avatar,
      loc:      "India",
      verified: false,
      time:     new Date().toISOString(),
      tag:      postTag,
      likes:    0,
      comments: 0,
      content:  postText.trim(),
    };
    setPosts(prev => [newPost, ...prev]);
    setPostText("");
    setCompose(false);
  };

  return (
    <AppShell>
      <Reveal className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="section-tag mb-1">Farmer Network</p>
          <h1 className="text-2xl font-bold">Community</h1>
          <p className="text-sm mt-0.5" style={{color:"var(--muted)"}}>
            Share tips, alerts and knowledge with farmers across India
          </p>
        </div>
        <button onClick={()=>setCompose(c=>!c)} className="btn btn-primary btn-sm">
          <Plus className="w-4 h-4"/> Share Post
        </button>
      </Reveal>

      {/* Compose */}
      <AnimatePresence>
        {compose && (
          <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:"auto"}} exit={{opacity:0,height:0}}
            className="overflow-hidden mb-5">
            <Card className="p-5">
              <h3 className="font-semibold mb-3">Share with the Community</h3>
              <textarea value={postText} onChange={e=>setPostText(e.target.value)}
                placeholder="Share a farming tip, pest alert, or question…"
                className="input resize-none h-24 mb-3" />
              <div className="flex flex-wrap gap-2 mb-3">
                {TAGS.slice(1).map(t=>(
                  <button key={t} onClick={()=>setPostTag(t)}
                    className={`badge cursor-pointer transition-all ${postTag===t?"badge-green":TAG_STYLE[t]??"badge-gray"}`}>
                    {t}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <button className="btn btn-ghost btn-sm"><Image className="w-4 h-4"/> Photo</button>
                </div>
                <div className="flex gap-2">
                  <button onClick={()=>{setCompose(false);setPostText("");}} className="btn btn-ghost btn-sm">Cancel</button>
                  <button onClick={handlePost} className="btn btn-primary btn-sm" disabled={!postText.trim()}>
                    <Send className="w-4 h-4"/> Post
                  </button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tags */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-5">
        {TAGS.map(t=>(
          <button key={t} onClick={()=>setActiveTag(t)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
              activeTag===t ? "bg-primary text-white border-primary" : "border-theme bg-card text-muted hover:border-primary/40"}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Posts */}
      <div className="max-w-2xl">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🌾</div>
            <h3 className="font-semibold text-lg mb-2">No posts yet</h3>
            <p className="text-sm mb-5" style={{color:"var(--muted)"}}>
              Be the first to share a tip or alert with the farming community!
            </p>
            <button onClick={()=>setCompose(true)} className="btn btn-primary btn-sm">
              <Plus className="w-4 h-4"/> Share First Post
            </button>
          </div>
        ) : (
          <StaggerList className="space-y-4">
            {filtered.map(post=>(
              <StaggerItem key={post.id}>
                <Card className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                        style={{background:"var(--primary)"}}>
                        {post.avatar}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold">{post.author}</span>
                          {post.verified && <BadgeCheck className="w-4 h-4 text-sky-500"/>}
                        </div>
                        <div className="flex items-center gap-1 text-xs" style={{color:"var(--muted)"}}>
                          <MapPin className="w-3 h-3"/>{post.loc} · {timeAgo(post.time)}
                        </div>
                      </div>
                    </div>
                    <span className={`badge ${TAG_STYLE[post.tag]??"badge-gray"}`}>{post.tag}</span>
                  </div>

                  <p className="text-sm leading-relaxed mb-4">{post.content}</p>

                  <div className="flex items-center gap-4 pt-3 border-t border-theme">
                    <motion.button whileTap={{scale:0.85}} onClick={()=>toggle(post.id)}
                      className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${liked.includes(post.id)?"text-red-500":"text-muted hover:text-red-500"}`}>
                      <Heart className={`w-4 h-4 ${liked.includes(post.id)?"fill-current":""}`}/>
                      {post.likes+(liked.includes(post.id)?1:0)}
                    </motion.button>
                    <button className="flex items-center gap-1.5 text-xs font-medium text-muted hover:text-[var(--text)] transition-colors">
                      <MessageCircle className="w-4 h-4"/>{post.comments}
                    </button>
                    <button className="flex items-center gap-1.5 text-xs font-medium text-muted hover:text-[var(--text)] transition-colors ml-auto">
                      <Share2 className="w-4 h-4"/> Share
                    </button>
                  </div>
                </Card>
              </StaggerItem>
            ))}
          </StaggerList>
        )}
      </div>
    </AppShell>
  );
}

