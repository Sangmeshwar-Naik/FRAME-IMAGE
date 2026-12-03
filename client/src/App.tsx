import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Aperture, ArrowUpRight, Bookmark, Camera, Check, ChevronDown, CloudUpload, Command, Grid2X2, Heart, Image as ImageIcon, LayoutDashboard, LogOut, Menu, Plus, Search, Settings2, Sparkles, X } from 'lucide-react';
import { api } from './api';
import type { Collection, ImageItem, User } from './types';

const demoImages = [
  {url:'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900',title:'Portrait study',tag:'PORTRAIT'},
  {url:'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900',title:'The quiet form',tag:'FASHION'},
  {url:'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900',title:'Soft structure',tag:'EDITORIAL'},
  {url:'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=900',title:'After the light',tag:'CAMPAIGN'},
  {url:'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=900',title:'Modern muse',tag:'PORTRAIT'},
  {url:'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900',title:'Still / moving',tag:'STUDIO'}
];

function App() {
  const [user,setUser] = useState<User|null>(null);
  const [loading,setLoading] = useState(true);
  const [images,setImages] = useState<ImageItem[]>([]);
  const [collections,setCollections] = useState<Collection[]>([]);
  const [search,setSearch] = useState('');
  const [uploadOpen,setUploadOpen] = useState(false);
  const [mobileOpen,setMobileOpen] = useState(false);
  const [notice,setNotice] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const refresh = async () => {
    const [i,c] = await Promise.all([api.images(),api.collections()]);
    setImages(i.items); setCollections(c.items);
  };
  useEffect(() => { api.me().then(r=>setUser(r.user)).catch(()=>{}).finally(()=>setLoading(false)); }, []);
  useEffect(() => { if(user) refresh().catch(e=>setNotice(e.message)); }, [user]);
  const logout = async () => { await api.logout(); setUser(null); setImages([]); navigate('/login'); };
  const toggleFavorite = async (item: ImageItem) => {
    try { const updated=await api.updateImage(item.id,{isFavorite:!item.isFavorite}); setImages(old=>old.map(x=>x.id===item.id?updated:x)); }
    catch(e:any){setNotice(e.message);}
  };
  const removeImage = async (id:string) => {
    if(!confirm('Delete this image permanently?')) return;
    try { await api.deleteImage(id); setImages(old=>old.filter(x=>x.id!==id)); }
    catch(e:any){setNotice(e.message);}
  };
  const addCollection = async () => {
    const name=prompt('Collection name');
    if(!name?.trim()) return;
    try { const item=await api.createCollection(name.trim()); setCollections(old=>[item,...old]); }
    catch(e:any){setNotice(e.message);}
  };
  const upload = async (files:File[]) => {
    try { await api.upload(files); await refresh(); setUploadOpen(false); setNotice(`${files.length} image(s) added to your archive.`); }
    catch(e:any){setNotice(e.message);}
  };

  if(loading) return <div className="loading-screen"><Aperture size={28}/><span>FRAME</span></div>;
  if(!user) return <Auth onSuccess={u=>{setUser(u);navigate('/');}}/>;

  const filtered = images.filter(x => `${x.title} ${x.description||''} ${(x.tags||[]).join(' ')}`.toLowerCase().includes(search.toLowerCase()));
  const page = location.pathname;
  const title = page.includes('favorites')?'Favorites':page.includes('collections')?'Collections':page.includes('portfolio')?'Portfolio':page.includes('settings')?'Settings':page.includes('library')?'Your archive':'Overview';

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?'open':''}`}>
      <div className="brand"><div className="brand-mark"><Aperture size={19}/></div><span>FRAME<span className="brand-dot">.</span></span><button className="mobile-close" onClick={()=>setMobileOpen(false)}><X size={18}/></button></div>
      <div className="workspace"><div className="avatar">F</div><div><strong>Personal studio</strong><small>Private workspace</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>
        <NavItem to="/" icon={<LayoutDashboard size={17}/>} label="Overview" active={page==='/'}/>
        <NavItem to="/library" icon={<Grid2X2 size={17}/>} label="All images" active={page==='/library'}/>
        <NavItem to="/collections" icon={<Bookmark size={17}/>} label="Collections" active={page==='/collections'}/>
        <NavItem to="/favorites" icon={<Heart size={17}/>} label="Favorites" active={page==='/favorites'}/>
        <NavItem to="/portfolio" icon={<Camera size={17}/>} label="Portfolio" active={page==='/portfolio'}/>
      </nav>
      <div className="side-collections"><div className="side-heading"><span>YOUR COLLECTIONS</span><button onClick={addCollection}><Plus size={15}/></button></div>
        {collections.slice(0,5).map(c=><button className="collection-link" key={c.id} onClick={()=>navigate('/collections')}><span className="collection-dot"/>{c.name}<small>{c.imageCount}</small></button>)}
        {!collections.length&&<p className="muted tiny">Your albums will appear here.</p>}
      </div>
      <div className="sidebar-bottom"><div className="storage-card"><div className="storage-icon"><CloudUpload size={17}/></div><strong>Your visual archive</strong><p>Every frame, one place.</p><div className="storage-line"><i/></div><small>Cloud storage connected</small></div>
        <button className="user-row" onClick={logout}><div className="user-avatar">{user.name.charAt(0).toUpperCase()}</div><span><strong>{user.name}</strong><small>{user.email}</small></span><LogOut size={16}/></button>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="breadcrumb">STUDIO <span>/</span> {title.toUpperCase()}</div>
        <div className="top-actions"><label className="searchbox"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search your archive"/><kbd>⌘ K</kbd></label><button className="icon-button" title="Settings"><Settings2 size={18}/></button><button className="upload-button" onClick={()=>setUploadOpen(true)}><Plus size={17}/> Upload images</button></div>
      </header>
      <div className="page-content">
        <Routes>
          <Route path="/" element={<Dashboard user={user} images={filtered} collections={collections} onUpload={()=>setUploadOpen(true)} onFavorite={toggleFavorite} onDelete={removeImage}/>}/>
          <Route path="/library" element={<GalleryPage title="Your archive" eyebrow="THE LIBRARY" subtitle="A home for everything worth keeping." images={filtered} onFavorite={toggleFavorite} onDelete={removeImage}/>}/>
          <Route path="/favorites" element={<GalleryPage title="Saved moments" eyebrow="FAVORITES" subtitle="The frames you keep coming back to." images={filtered.filter(x=>x.isFavorite)} onFavorite={toggleFavorite} onDelete={removeImage}/>}/>
          <Route path="/collections" element={<CollectionsPage collections={collections} images={images} onAdd={addCollection} onDelete={async id=>{await api.deleteCollection(id);setCollections(old=>old.filter(c=>c.id!==id));await refresh();}}/>}/>
          <Route path="/portfolio" element={<PortfolioPage images={images}/>}/>
          <Route path="/settings" element={<div className="empty-state"><Settings2/><h2>Studio settings</h2><p>Account and privacy settings are coming next.</p></div>}/>
          <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
      </div>
    </main>
    <AnimatePresence>{uploadOpen&&<UploadModal onClose={()=>setUploadOpen(false)} onUpload={upload}/>}</AnimatePresence>
    {notice&&<div className="toast">{notice}<button onClick={()=>setNotice('')}><X size={14}/></button></div>}
  </div>;
}

function NavItem({to,icon,label,active}:{to:string;icon:React.ReactNode;label:string;active:boolean}) {
  return <a href={to} className={`nav-item ${active?'active':''}`} onClick={e=>{e.preventDefault();window.history.pushState({},'',to);window.dispatchEvent(new PopStateEvent('popstate'));}}>{icon}<span>{label}</span>{active&&<i/>}</a>;
}

function Dashboard({user,images,collections,onUpload,onFavorite,onDelete}:{user:User;images:ImageItem[];collections:Collection[];onUpload:()=>void;onFavorite:(i:ImageItem)=>void;onDelete:(id:string)=>void}) {
  const recent=images.slice(0,6);
  return <div className="page-enter">
    <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> YOUR PRIVATE VISUAL SPACE</div><h1>Good evening, <em>{user.name.split(' ')[0]}.</em></h1><p className="lead">A little room for all the things you see.</p></div><button className="round-action" onClick={onUpload}><Plus size={19}/></button></section>
    <section className="hero-panel"><div className="hero-copy"><span className="hero-kicker">THE FRAME EDIT — 001</span><h2>Collect moments.<br/><i>Keep the feeling.</i></h2><p>Your personal archive for photographs, visual ideas and the details that inspire you.</p><button className="text-link" onClick={onUpload}>Add to your archive <ArrowUpRight size={16}/></button></div><div className="hero-visual"><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1200&q=85" alt="Editorial portrait"/><div className="hero-caption"><span>01 / 04</span><span>VISUAL STUDIES</span></div></div><div className="hero-index">F—01</div></section>
    <section className="stats-row"><Stat label="TOTAL FRAMES" value={images.length.toString().padStart(2,'0')} icon={<ImageIcon/>}/><Stat label="COLLECTIONS" value={collections.length.toString().padStart(2,'0')} icon={<Bookmark/>}/><Stat label="FAVORITES" value={images.filter(i=>i.isFavorite).length.toString().padStart(2,'0')} icon={<Heart/>}/><div className="stat-note"><Sparkles size={17}/><span>Your archive is yours.<br/><b>Private by design.</b></span></div></section>
    <section className="section-block"><div className="section-heading"><div><div className="eyebrow">RECENTLY ADDED</div><h2>Fresh from your archive<span>.</span></h2></div><a href="/library" onClick={e=>{e.preventDefault();window.history.pushState({},'','/library');window.dispatchEvent(new PopStateEvent('popstate'));}}>View all <ArrowUpRight size={15}/></a></div>
      {recent.length?<ImageGrid images={recent} onFavorite={onFavorite} onDelete={onDelete}/>:<EmptyImages onUpload={onUpload}/>}
    </section>
    <section className="inspiration-strip"><span>THE ART OF KEEPING</span><p>“A photograph is a secret about a secret. The more it tells you, the less you know.”</p><small>— DIANE ARBUS</small></section>
  </div>;
}
function Stat({label,value,icon}:{label:string;value:string;icon:React.ReactNode}) {return <div className="stat"><div className="stat-icon">{icon}</div><div><small>{label}</small><strong>{value}</strong></div></div>}

function GalleryPage({title,eyebrow,subtitle,images,onFavorite,onDelete}:{title:string;eyebrow:string;subtitle:string;images:ImageItem[];onFavorite:(i:ImageItem)=>void;onDelete:(id:string)=>void}) {
  return <div className="page-enter"><div className="page-title-row"><div><div className="eyebrow">{eyebrow}</div><h1>{title}<span>.</span></h1><p className="lead">{subtitle}</p></div><div className="count-pill">{images.length} FRAMES</div></div>{images.length?<ImageGrid images={images} onFavorite={onFavorite} onDelete={onDelete}/>:<div className="empty-state"><ImageIcon size={30}/><h2>Nothing here just yet</h2><p>Upload a few photographs to begin your collection.</p></div>}</div>;
}
function ImageGrid({images,onFavorite,onDelete}:{images:ImageItem[];onFavorite:(i:ImageItem)=>void;onDelete:(id:string)=>void}) {
  return <div className="image-grid">{images.map((image,i)=><motion.article layout key={image.id} className="image-card" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:i*.035}}><div className="image-wrap"><img src={image.url} alt={image.title} loading="lazy"/><div className="image-overlay"><button onClick={()=>onFavorite(image)} title="Favorite"><Heart size={17} fill={image.isFavorite?'currentColor':'none'}/></button><button onClick={()=>onDelete(image.id)} title="Delete"><X size={17}/></button></div></div><div className="image-meta"><div><strong>{image.title}</strong><small>{new Date(image.createdAt).toLocaleDateString()}</small></div><span>{image.format.toUpperCase()}</span></div></motion.article>)}</div>;
}
function EmptyImages({onUpload}:{onUpload:()=>void}) {return <div className="empty-upload"><div className="empty-art"><ImageIcon size={28}/><Plus size={15}/></div><h3>Your story starts here.</h3><p>Upload your first photographs and start building a visual archive.</p><button className="dark-button" onClick={onUpload}>Upload your first images <ArrowUpRight size={16}/></button></div>}

function CollectionsPage({collections,images,onAdd,onDelete}:{collections:Collection[];images:ImageItem[];onAdd:()=>void;onDelete:(id:string)=>void}) {
  return <div className="page-enter"><div className="page-title-row"><div><div className="eyebrow">CURATED BY YOU</div><h1>Collections<span>.</span></h1><p className="lead">Different folders for different ways of seeing.</p></div><button className="dark-button" onClick={onAdd}><Plus size={16}/> New collection</button></div>
  {collections.length?<div className="collection-grid">{collections.map((c,i)=><article className="collection-card" key={c.id}><div className="collection-cover">{images[i]&&<img src={images[i].url} alt=""/>}<span>0{i+1}</span><button onClick={()=>onDelete(c.id)}><X size={16}/></button></div><div className="collection-info"><div><h3>{c.name}</h3><small>{c.imageCount} FRAMES</small></div><ArrowUpRight size={18}/></div></article>)}</div>:<div className="empty-state"><Bookmark size={30}/><h2>Make room for a theme</h2><p>Create collections for travel, portraits, inspiration or anything you love.</p><button className="dark-button" onClick={onAdd}><Plus size={16}/> Create collection</button></div>}</div>;
}
function PortfolioPage({images}:{images:ImageItem[]}) {
  return <div className="portfolio-page page-enter"><div className="eyebrow">A PRIVATE PRESENTATION</div><h1>The visual<br/><em>diary.</em></h1><p className="lead">A considered selection from your personal archive.</p><div className="portfolio-grid">{(images.length?images:[]).slice(0,12).map((im,i)=><figure key={im.id}><img src={im.url} alt={im.title}/><figcaption><span>0{i+1} / FRAME STUDY</span><b>{im.title}</b></figcaption></figure>)}</div>{!images.length&&<div className="empty-state"><Camera/><h2>Your portfolio awaits</h2><p>Upload images to begin shaping your private presentation.</p></div>}</div>;
}
function UploadModal({onClose,onUpload}:{onClose:()=>void;onUpload:(files:File[])=>void}) {
  const [files,setFiles]=useState<File[]>([]); const [drag,setDrag]=useState(false); const [busy,setBusy]=useState(false);
  const choose=(list:FileList|null)=>{if(list)setFiles(Array.from(list).filter(f=>f.type.startsWith('image/')).slice(0,12));};
  return <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><motion.div className="upload-modal" initial={{y:20,opacity:0}} animate={{y:0,opacity:1}} exit={{y:20,opacity:0}}><div className="modal-head"><div><div className="eyebrow">ADD TO YOUR ARCHIVE</div><h2>Bring it into <em>FRAME.</em></h2></div><button onClick={onClose}><X/></button></div><label className={`dropzone ${drag?'dragging':''}`} onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);choose(e.dataTransfer.files);}}><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={e=>choose(e.target.files)}/><div className="upload-symbol"><CloudUpload size={25}/></div><strong>Drop your images here</strong><span>or click to browse · JPG, PNG, WebP, AVIF · up to 15 MB each</span></label>{files.length>0&&<div className="selected-files"><div>{files.length} selected</div>{files.map(f=><span key={f.name}>{f.name}</span>)}</div>}<div className="modal-foot"><span><Check size={14}/> Private and secure storage</span><button className="dark-button" disabled={!files.length||busy} onClick={async()=>{setBusy(true);await onUpload(files);setBusy(false);}}>{busy?'Uploading…':`Upload ${files.length||''} images`} <ArrowUpRight size={16}/></button></div></motion.div></motion.div>;
}
function Auth({onSuccess}:{onSuccess:(u:User)=>void}) {
  const [mode,setMode]=useState<'login'|'register'>('login'); const [name,setName]=useState(''); const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  const submit=async(e:React.FormEvent)=>{e.preventDefault();setBusy(true);setError('');try{const r=mode==='login'?await api.login(email,password):await api.register(name,email,password);onSuccess(r.user);}catch(e:any){setError(e.message);}finally{setBusy(false);}};
  return <div className="auth-screen"><div className="auth-left"><div className="brand"><div className="brand-mark"><Aperture size={19}/></div><span>FRAME<span className="brand-dot">.</span></span></div><div className="auth-art"><img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1400" alt="Fashion editorial"/><div className="auth-art-copy"><span>YOUR PRIVATE VISUAL ARCHIVE</span><h1>Keep what<br/><em>moves you.</em></h1></div><small>AN EXERCISE IN LOOKING CLOSER — 2026</small></div></div><div className="auth-right"><div className="auth-form-wrap"><div className="eyebrow">WELCOME TO YOUR STUDIO</div><h2>{mode==='login'?'A space of your own.':'Begin your archive.'}</h2><p>{mode==='login'?'Sign in to return to your visual world.':'Create your private FRAME workspace.'}</p><form onSubmit={submit}>{mode==='register'&&<label>Your name<input value={name} onChange={e=>setName(e.target.value)} required minLength={2}/></label>}<label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={10}/>{mode==='register'&&<small>Use at least 10 characters.</small>}</label>{error&&<div className="form-error">{error}</div>}<button className="dark-button auth-submit" disabled={busy}>{busy?'Please wait…':mode==='login'?'Enter your studio':'Create my studio'} <ArrowUpRight size={16}/></button></form><div className="auth-switch">{mode==='login'?"New to FRAME?":"Already have an account?"}<button onClick={()=>{setMode(mode==='login'?'register':'login');setError('');}}>{mode==='login'?'Create an account':'Sign in'}</button></div><div className="auth-private"><Check size={14}/> Private by design. Your images belong to you.</div></div></div></div>;
}

export default App;
