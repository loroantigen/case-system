import React, { useState, useEffect } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from "firebase/auth";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  query,
  where
} from "firebase/firestore";
import { auth, db } from "./firebase";

export default function App() {
  // ================= STATE =================
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null); // Local storage for current user's role/facility
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [mode, setMode] = useState("login"); // login, register
  const [page, setPage] = useState("add"); 
  const [search, setSearch] = useState("");
  const [cases, setCases] = useState([]);
  const [allUsers, setAllUsers] = useState([]); 

  // Auth & Registration Inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [regFullName, setRegFullName] = useState("");
  const [regFacility, setRegFacility] = useState("");

  // ================= MATERNAL FORM STATE (XLSX Full Map) =================
  const initialForm = {
    district_no: "",
    get_hc_site: "", 
    reporter_name: "",
    reporter_position: "",
    reporting_classification: "new_case",
    family_serial: "",
    case_id: "", 
    mothers_last_name: "",
    mothers_first_name: "",
    mothers_birth_date: "",
    mothers_age: "",
    is_high_risk: "no",
    gravida: 0,
    para: 0,
    status: "pending",
    createdAt: new Date().toISOString()
  };
  const [form, setForm] = useState(initialForm);

  // ================= AUTH LISTENER =================
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setLoading(true);
      if (u) {
        const snap = await getDoc(doc(db, "users", u.uid));
        if (snap.exists() && snap.data().status === "approved") {
          const data = snap.data();
          setUser(u);
          setUserData(data);
          // Auto-fill facility for encoders
          if (data.role === "encoder") {
            setForm(prev => ({ ...prev, get_hc_site: data.facility }));
          }
          loadCases();
        } else {
          if (snap.exists() && snap.data().status === "pending") alert("Access Denied: Account is pending Admin approval.");
          await signOut(auth);
        }
      } else { setUser(null); setUserData(null); }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // ================= DATA FETCHING =================
  const loadCases = async () => {
    setTableLoading(true);
    const snap = await getDocs(collection(db, "cases"));
    const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    setCases(data.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)));
    setTableLoading(false);
  };

  const loadUsers = async () => {
    setTableLoading(true);
    const snap = await getDocs(collection(db, "users"));
    setAllUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    setTableLoading(false);
  };

  // Trigger loadUsers whenever admin page is opened
  useEffect(() => { if (page === "admin") loadUsers(); }, [page]);

  // ================= CALCULATION LOGIC =================
  useEffect(() => {
    // 1. Calculate Age
    let age = "";
    if (form.mothers_birth_date) {
      const birth = new Date(form.mothers_birth_date);
      const today = new Date();
      age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    }
    // 2. Format Date for ID (YYYYMMDD)
    const formattedDate = form.mothers_birth_date ? form.mothers_birth_date.replace(/-/g, '') : "00000000";
    // 3. Generate Case ID: concat(${family_serial},'-',${get_hc_site},'-', ${mothers_last_name},'-', format-date(${mothers_birth_date}, '%Y%m%d'))
    const generatedId = `${form.family_serial || "0000"}-${form.get_hc_site || "SITE"}-${(form.mothers_last_name || "LNAME").toUpperCase()}-${formattedDate}`;
    
    setForm(prev => ({ ...prev, mothers_age: age, case_id: generatedId }));
  }, [form.family_serial, form.get_hc_site, form.mothers_last_name, form.mothers_birth_date]);

  // ================= ACTIONS =================
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", res.user.uid), {
        uid: res.user.uid,
        email,
        fullName: regFullName,
        facility: regFacility,
        role: "encoder",
        status: "pending"
      });
      alert("Registration sent! Wait for Admin approval.");
      setMode("login");
      await signOut(auth);
    } catch (e) { alert(e.message); }
  };

  const saveRecord = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "cases"), { ...form, createdAt: new Date().toISOString() });
      alert("Record Saved Successfully!");
      setForm({...initialForm, get_hc_site: userData.facility});
      setPage("cases");
      loadCases();
    } catch (e) { alert(e.message); }
  };

  const approveUser = async (uid) => {
    await updateDoc(doc(db, "users", uid), { status: "approved" });
    loadUsers();
  };

  const deleteUser = async (uid) => {
    if(window.confirm("Delete this registration request?")) {
      await deleteDoc(doc(db, "users", uid));
      loadUsers();
    }
  };

  // ================= PRIVACY FILTERING =================
  const filteredCases = cases.filter(c => {
    const term = search.toLowerCase();
    const matchesSearch = (c.case_id || "").toLowerCase().includes(term) || (c.mothers_last_name || "").toLowerCase().includes(term);
    
    if (userData?.role === "admin") return matchesSearch; // Admin sees all
    return matchesSearch && c.get_hc_site === userData?.facility; // Encoder sees only their site
  });

  if (loading) return <div className="h-screen flex items-center justify-center font-bold text-blue-600">Loading Portal...</div>;

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4 font-sans">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <h1 className="text-2xl font-black text-center text-blue-800 mb-6 uppercase tracking-tight">QC Maternal Health</h1>
        <div className="flex bg-slate-100 p-1 rounded-lg mb-6">
          <button onClick={() => setMode("login")} className={`flex-1 py-2 rounded-md font-bold ${mode === "login" ? "bg-white shadow text-blue-600" : "text-slate-500"}`}>Login</button>
          <button onClick={() => setMode("register")} className={`flex-1 py-2 rounded-md font-bold ${mode === "register" ? "bg-white shadow text-blue-600" : "text-slate-500"}`}>Register</button>
        </div>

        {mode === "login" ? (
          <div className="space-y-4">
            <input className="w-full border p-3 rounded-xl" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
            <input className="w-full border p-3 rounded-xl" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
            <button onClick={() => signInWithEmailAndPassword(auth, email, password)} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold shadow-lg hover:bg-blue-700">Sign In</button>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3">
            <input required className="w-full border p-3 rounded-xl" placeholder="Full Name" onChange={e => setRegFullName(e.target.value)} />
            <input required className="w-full border p-3 rounded-xl" placeholder="Health Center (HC Site)" onChange={e => setRegFacility(e.target.value)} />
            <input required className="w-full border p-3 rounded-xl" placeholder="Email" onChange={e => setEmail(e.target.value)} />
            <input required className="w-full border p-3 rounded-xl" type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />
            <button type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold shadow-lg uppercase">Submit for Approval</button>
          </form>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      {/* SIDEBAR */}
      <aside className="w-full md:w-64 bg-white border-r p-6 space-y-2">
        <div className="mb-8">
          <h2 className="text-xl font-black text-blue-800 uppercase">MHP System</h2>
          <div className="bg-blue-50 text-blue-700 p-2 rounded-lg mt-2 text-[10px] font-bold uppercase tracking-widest">
            {userData?.role}: {userData?.facility || "Central Admin"}
          </div>
        </div>
        <button onClick={() => setPage("add")} className={`w-full text-left p-3 rounded-xl font-bold ${page === 'add' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'}`}>New Record</button>
        <button onClick={() => setPage("cases")} className={`w-full text-left p-3 rounded-xl font-bold ${page === 'cases' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'}`}>View Archives</button>
        {userData?.role === "admin" && (
          <button onClick={() => setPage("admin")} className={`w-full text-left p-3 rounded-xl font-bold ${page === 'admin' ? 'bg-orange-500 text-white shadow-lg' : 'text-orange-600 hover:bg-orange-50'}`}>User Approval</button>
        )}
        <button onClick={() => signOut(auth)} className="w-full text-left p-3 text-red-500 font-bold mt-10 hover:bg-red-50 rounded-xl">Logout</button>
      </aside>

      {/* MAIN */}
      <main className="flex-1 p-4 md:p-10 overflow-y-auto">
        {/* APPROVAL TAB */}
        {page === "admin" && (
          <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
            <div className="p-6 border-b flex justify-between items-center bg-orange-50">
              <h2 className="text-lg font-black text-orange-900 uppercase">Account Management</h2>
              <button onClick={loadUsers} className="text-xs font-bold bg-orange-200 text-orange-800 px-3 py-1 rounded-full uppercase">Refresh List</button>
            </div>
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase">
                <tr><th className="p-4">User Details</th><th className="p-4">Assigned Site</th><th className="p-4">Status</th><th className="p-4 text-center">Action</th></tr>
              </thead>
              <tbody className="divide-y text-sm">
                {allUsers.filter(u => u.role !== 'admin').map(u => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="p-4">
                      <p className="font-bold">{u.fullName}</p>
                      <p className="text-[10px] text-slate-400">{u.email}</p>
                    </td>
                    <td className="p-4 font-black text-xs uppercase">{u.facility}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${u.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{u.status}</span>
                    </td>
                    <td className="p-4 flex justify-center gap-2">
                      {u.status === 'pending' && <button onClick={() => approveUser(u.id)} className="bg-blue-600 text-white px-4 py-1 rounded font-bold text-xs uppercase">Approve</button>}
                      <button onClick={() => deleteUser(u.id)} className="text-red-500 hover:bg-red-50 px-3 py-1 rounded font-bold text-xs uppercase">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ADD CASE */}
        {page === "add" && (
          <form onSubmit={saveRecord} className="max-w-5xl space-y-6">
             <header className="flex flex-col md:flex-row justify-between md:items-end gap-4 border-b pb-6">
                <div>
                   <h1 className="text-3xl font-black text-slate-800 tracking-tighter">New Case Registration</h1>
                   <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Health Center Site: <span className="text-blue-600">{form.get_hc_site}</span></p>
                </div>
                <div className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-mono text-sm font-bold shadow-xl border-t border-slate-700">
                   ID: {form.case_id}
                </div>
             </header>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-3xl shadow-sm border space-y-4">
                   <h3 className="font-black text-blue-600 text-[10px] uppercase tracking-widest">1. Reporting Information</h3>
                   <input required className="w-full border p-3 rounded-xl" placeholder="Facility Acronym *" value={form.get_hc_site} readOnly={userData?.role === 'encoder'} onChange={e => setForm({...form, get_hc_site: e.target.value})} />
                   <input required className="w-full border p-3 rounded-xl" placeholder="Family Serial Number *" type="number" value={form.family_serial} onChange={e => setForm({...form, family_serial: e.target.value})} />
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border space-y-4">
                   <h3 className="font-black text-emerald-600 text-[10px] uppercase tracking-widest">2. Patient Details</h3>
                   <div className="grid grid-cols-2 gap-3">
                     <input required className="border p-3 rounded-xl col-span-2" placeholder="Last Name" value={form.mothers_last_name} onChange={e => setForm({...form, mothers_last_name: e.target.value})} />
                     <input required className="border p-3 rounded-xl col-span-2" placeholder="First Name" value={form.mothers_first_name} onChange={e => setForm({...form, mothers_first_name: e.target.value})} />
                     <div className="flex flex-col">
                        <label className="text-[9px] font-bold text-slate-400 ml-2">BIRTH DATE</label>
                        <input required type="date" className="border p-3 rounded-xl" value={form.mothers_birth_date} onChange={e => setForm({...form, mothers_birth_date: e.target.value})} />
                     </div>
                     <div className="flex flex-col">
                        <label className="text-[9px] font-bold text-slate-400 ml-2">AGE</label>
                        <input readOnly className="border p-3 rounded-xl bg-slate-50 font-black" value={form.mothers_age} />
                     </div>
                   </div>
                </div>
             </div>
             <button type="submit" className="w-full bg-blue-700 text-white py-6 rounded-3xl font-black text-xl shadow-2xl hover:bg-blue-800 transform hover:scale-[1.01] transition-all">SUBMIT RECORD</button>
          </form>
        )}

        {/* VIEW ARCHIVE */}
        {page === "cases" && (
          <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
            <div className="p-6 border-b flex flex-col md:flex-row justify-between items-center gap-4">
              <h2 className="text-xl font-black text-slate-800">Archive {userData?.role !== 'admin' && `(${userData?.facility})`}</h2>
              <input className="border p-3 rounded-2xl w-full md:w-80 bg-slate-50 outline-none focus:ring-2 focus:ring-blue-400 font-bold text-sm" placeholder="Search ID or Patient..." onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <tr><th className="p-4">Case ID</th><th className="p-4">Patient</th><th className="p-4">HC Site</th><th className="p-4">Created At</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {tableLoading ? (
                    <tr><td colSpan="4" className="p-10 text-center animate-pulse">Loading records...</td></tr>
                  ) : filteredCases.length > 0 ? (
                    filteredCases.map(c => (
                      <tr key={c.id} className="hover:bg-blue-50 transition-colors">
                        <td className="p-4 font-mono text-[11px] font-bold text-blue-600">{c.case_id}</td>
                        <td className="p-4 font-black uppercase text-xs">{c.mothers_last_name}, {c.mothers_first_name}</td>
                        <td className="p-4 text-[10px] font-bold text-slate-500 uppercase">{c.get_hc_site}</td>
                        <td className="p-4 text-[10px] text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan="4" className="p-10 text-center text-slate-300 font-black italic">No records found for this facility</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}