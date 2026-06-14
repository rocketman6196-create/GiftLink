import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Gift, Search, User, LogOut, Plus, Recycle, MapPin, MessageCircle } from "lucide-react";
import { api } from "./api.js";
import "./styles.css";

function App() {
  const params = new URLSearchParams(window.location.search);
  const initialScreen = params.get("screen") || "home";
  const forceLoggedOut = params.get("loggedOut") === "1";
  const initialDemoUser = params.get("demoUser") === "1"
    ? { id: "seed-user", name: "GiftLink Team", email: "demo@giftlink.local", location: "New York, NY", bio: "Demo account for reviewing the GiftLink project." }
    : null;
  const [route, setRoute] = useState({
    name: initialScreen === "details" ? "details" : initialScreen,
    id: params.get("id") || "lamp-001"
  });
  const [user, setUser] = useState(() => forceLoggedOut ? null : initialDemoUser || JSON.parse(localStorage.getItem("giftlink_user") || "null"));
  const [listings, setListings] = useState([]);
  const [filters, setFilters] = useState({
    q: params.get("q") || "",
    category: params.get("category") || "",
    condition: params.get("condition") || "",
    location: params.get("location") || ""
  });
  const [status, setStatus] = useState("");

  async function loadListings(nextFilters = filters) {
    const params = new URLSearchParams(Object.entries(nextFilters).filter(([, value]) => value));
    const data = await api(`/listings?${params}`);
    setListings(data.listings);
  }

  useEffect(() => {
    loadListings().catch((error) => setStatus(error.message));
  }, []);

  function saveAuth(data) {
    localStorage.setItem("giftlink_token", data.token);
    localStorage.setItem("giftlink_user", JSON.stringify(data.user));
    setUser(data.user);
    setRoute({ name: "listings" });
  }

  function logout() {
    localStorage.removeItem("giftlink_token");
    localStorage.removeItem("giftlink_user");
    setUser(null);
    setRoute({ name: "home" });
  }

  const selectedListing = useMemo(
    () => listings.find((item) => item.id === route.id),
    [listings, route]
  );

  return (
    <>
      <nav className="nav">
        <button className="brand" onClick={() => setRoute({ name: "home" })} aria-label="GiftLink home">
          <Gift size={24} />
          <span>GiftLink</span>
        </button>
        <div className="nav-actions">
          <button onClick={() => setRoute({ name: "listings" })}>Listings</button>
          {user && <button onClick={() => setRoute({ name: "create" })}><Plus size={17} /> Give</button>}
          {user ? (
            <>
              <span className="user-chip">{user.name}</span>
              <button onClick={() => setRoute({ name: "profile" })}><User size={17} /> Profile</button>
              <button className="icon-btn" onClick={logout} title="Log out"><LogOut size={18} /></button>
            </>
          ) : (
            <>
              <button onClick={() => setRoute({ name: "login" })}>Login</button>
              <button className="primary" onClick={() => setRoute({ name: "register" })}>Register</button>
            </>
          )}
        </div>
      </nav>

      <main>
        <div className="deployment-badge">Deployment URL: {window.location.href}</div>
        {status && <p className="toast">{status}</p>}
        {route.name === "home" && <Home setRoute={setRoute} listings={listings.slice(0, 3)} />}
        {route.name === "listings" && (
          <Listings
            listings={listings}
            filters={filters}
            setFilters={setFilters}
            loadListings={loadListings}
            setRoute={setRoute}
          />
        )}
        {route.name === "details" && (
          <Details
            listing={selectedListing}
            user={user}
            reload={loadListings}
            setRoute={setRoute}
            setStatus={setStatus}
          />
        )}
        {route.name === "login" && <Auth mode="login" saveAuth={saveAuth} setRoute={setRoute} setStatus={setStatus} />}
        {route.name === "register" && <Auth mode="register" saveAuth={saveAuth} setRoute={setRoute} setStatus={setStatus} />}
        {route.name === "profile" && <Profile user={user} setUser={setUser} setStatus={setStatus} />}
        {route.name === "create" && <CreateListing setStatus={setStatus} reload={loadListings} setRoute={setRoute} />}
      </main>
    </>
  );
}

function Home({ setRoute, listings }) {
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow"><Recycle size={18} /> Free household reuse network</p>
        <h1>Give useful things another life nearby.</h1>
        <p>
          GiftLink connects neighbors who are clearing space with people who can reuse furniture,
          decor, kitchen goods, and everyday household items.
        </p>
        <div className="hero-actions">
          <button className="primary" onClick={() => setRoute({ name: "listings" })}><Search size={18} /> Find items</button>
          <button onClick={() => setRoute({ name: "register" })}>Join GiftLink</button>
        </div>
      </div>
      <div className="hero-board">
        {listings.map((item) => <ListingCard key={item.id} item={item} setRoute={setRoute} />)}
      </div>
    </section>
  );
}

function Listings({ listings, filters, setFilters, loadListings, setRoute }) {
  function update(name, value) {
    const next = { ...filters, [name]: value };
    setFilters(next);
    loadListings(next);
  }
  return (
    <section className="page">
      <header className="section-head">
        <div>
          <p className="eyebrow">Available now</p>
          <h2>Browse reusable household items</h2>
        </div>
      </header>
      <div className="filters">
        <label><Search size={16} /><input value={filters.q} onChange={(e) => update("q", e.target.value)} placeholder="Search lamps, chairs, mugs" /></label>
        <select value={filters.category} onChange={(e) => update("category", e.target.value)}>
          <option value="">All categories</option>
          <option>Decor</option><option>Furniture</option><option>Kitchen</option><option>Electronics</option>
        </select>
        <select value={filters.condition} onChange={(e) => update("condition", e.target.value)}>
          <option value="">Any condition</option>
          <option>Like new</option><option>Good</option><option>Fair</option>
        </select>
        <input value={filters.location} onChange={(e) => update("location", e.target.value)} placeholder="Location" />
      </div>
      <div className="grid">
        {listings.map((item) => <ListingCard key={item.id} item={item} setRoute={setRoute} />)}
      </div>
    </section>
  );
}

function ListingCard({ item, setRoute }) {
  return (
    <article className="card" onClick={() => setRoute({ name: "details", id: item.id })}>
      <img src={item.image} alt="" />
      <div>
        <span>{item.category} / {item.condition}</span>
        <h3>{item.title}</h3>
        <p><MapPin size={15} /> {item.location}</p>
      </div>
    </article>
  );
}

function Details({ listing, user, reload, setRoute, setStatus }) {
  const [text, setText] = useState("");
  if (!listing) return <section className="page"><h2>Listing not found</h2></section>;
  async function comment(e) {
    e.preventDefault();
    try {
      await api(`/listings/${listing.id}/comments`, { method: "POST", body: JSON.stringify({ text }) });
      setText("");
      await reload();
    } catch (error) {
      setStatus(error.message);
    }
  }
  return (
    <section className="details">
      <img src={listing.image} alt="" />
      <div className="details-copy">
        <p className="eyebrow">{listing.category} / {listing.condition}</p>
        <h2>{listing.title}</h2>
        <p className="location"><MapPin size={17} /> {listing.location}</p>
        <p>{listing.description}</p>
        <div className="comments">
          <h3><MessageCircle size={18} /> Comments</h3>
          {listing.comments.map((comment) => (
            <p key={comment.id}><strong>{comment.user}</strong>: {comment.text} <span>{comment.sentiment}</span></p>
          ))}
          {user ? (
            <form onSubmit={comment} className="inline-form">
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask a pickup question" />
              <button className="primary">Post</button>
            </form>
          ) : (
            <button onClick={() => setRoute({ name: "login" })}>Login to comment</button>
          )}
        </div>
      </div>
    </section>
  );
}

function Auth({ mode, saveAuth, setRoute, setStatus }) {
  const screenshotRegister = new URLSearchParams(window.location.search).get("screen") === "register";
  const [form, setForm] = useState(
    screenshotRegister && mode === "register"
      ? { name: "Avery Reviewer", email: "avery.reviewer@example.com", password: "password123", location: "Brooklyn, NY", bio: "" }
      : { name: "", email: "", password: "", location: "", bio: "" }
  );
  async function submit(e) {
    e.preventDefault();
    try {
      const path = mode === "login" ? "/auth/login" : "/auth/register";
      const data = await api(path, { method: "POST", body: JSON.stringify(form) });
      saveAuth(data);
    } catch (error) {
      setStatus(error.message);
    }
  }
  return (
    <section className="auth-panel">
      <form onSubmit={submit}>
        <h2>{mode === "login" ? "Welcome back" : "Create your GiftLink account"}</h2>
        {mode === "register" && <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />}
        <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input required type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {mode === "register" && <input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />}
        <button className="primary">{mode === "login" ? "Login" : "Register"}</button>
        <button type="button" onClick={() => setRoute({ name: mode === "login" ? "register" : "login" })}>
          {mode === "login" ? "Need an account?" : "Already registered?"}
        </button>
      </form>
    </section>
  );
}

function Profile({ user, setUser, setStatus }) {
  const [form, setForm] = useState(user || { name: "", location: "", bio: "" });
  if (!user) return <section className="page"><h2>Please login first.</h2></section>;
  async function save(e) {
    e.preventDefault();
    try {
      const data = await api("/profile", { method: "PUT", body: JSON.stringify(form) });
      localStorage.setItem("giftlink_user", JSON.stringify(data.user));
      setUser(data.user);
      setStatus("Profile updated.");
    } catch (error) {
      setStatus(error.message);
    }
  }
  return (
    <section className="auth-panel">
      <form onSubmit={save}>
        <h2>Edit profile</h2>
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input value={form.location || ""} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Location" />
        <textarea value={form.bio || ""} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Bio" />
        <button className="primary">Save profile</button>
      </form>
    </section>
  );
}

function CreateListing({ setStatus, reload, setRoute }) {
  const [form, setForm] = useState({
    title: "", category: "Furniture", condition: "Good", location: "", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80", description: ""
  });
  async function submit(e) {
    e.preventDefault();
    try {
      await api("/listings", { method: "POST", body: JSON.stringify(form) });
      await reload();
      setRoute({ name: "listings" });
    } catch (error) {
      setStatus(error.message);
    }
  }
  return (
    <section className="auth-panel wide">
      <form onSubmit={submit}>
        <h2>Give away an item</h2>
        <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <div className="split">
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>Furniture</option><option>Decor</option><option>Kitchen</option><option>Electronics</option></select>
          <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}><option>Like new</option><option>Good</option><option>Fair</option></select>
        </div>
        <input required placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
        <input required placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        <textarea required placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="primary">Publish listing</button>
      </form>
    </section>
  );
}

createRoot(document.getElementById("root")).render(<App />);
