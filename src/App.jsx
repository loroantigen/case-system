import { useState, useEffect } from "react";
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
  setDoc
} from "firebase/firestore";

import { auth, db } from "./firebase";

export default function App() {

  // ================= AUTH =================
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("encoder");
  const [loading, setLoading] = useState(true);

  const [mode, setMode] = useState("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [fullName, setFullName] = useState("");
  const [location, setLocation] = useState("");
  const [designation, setDesignation] = useState("");

  // ================= UI =================
  const [page, setPage] = useState("profile");

  // ================= DATA =================
  const [users, setUsers] = useState([]);
  const [cases, setCases] = useState([]);
  const [search, setSearch] = useState("");

  // ================= CASE FORM (COMPLETE) =================
  const [form, setForm] = useState({
    case_id: "",
    name: "",
    age: "",
    address: "",
    status: "pending"
  });

  // ================= AUTH LISTENER =================
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      try {
        setLoading(true);

        if (!u) {
          setUser(null);
          setLoading(false);
          return;
        }

        const userRef = doc(db, "users", u.uid);
        const snap = await getDoc(userRef);

        if (!snap.exists()) {
          await signOut(auth);
          setLoading(false);
          return;
        }

        const data = snap.data();

        if (data.status !== "approved") {
          await signOut(auth);
          alert("Account not approved yet");
          setLoading(false);
          return;
        }

        setUser(u);
        setRole(data.role || "encoder");

        await loadCases();
        await loadUsers();

        setLoading(false);
      } catch (e) {
        console.error(e);
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  // ================= LOADERS =================
  const loadCases = async () => {
    const snap = await getDocs(collection(db, "cases"));
    setCases(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  };

  const loadUsers = async () => {
    const snap = await getDocs(collection(db, "users"));
    setUsers(snap.docs.map(d => ({ uid: d.id, ...d.data() })));
  };

  // ================= AUTH =================
  const login = async () => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const register = async () => {
    const res = await createUserWithEmailAndPassword(auth, email, password);

    await setDoc(doc(db, "users", res.user.uid), {
      uid: res.user.uid,
      email,
      fullName,
      locationAssigned: location,
      designation,
      role: "encoder",
      status: "pending"
    });

    await signOut(auth);
    alert("Registered! Wait for admin approval");
  };

  const logout = () => signOut(auth);

  // ================= CASES =================
  const addCase = async () => {
    await addDoc(collection(db, "cases"), form);

    setForm({
      case_id: "",
      name: "",
      age: "",
      address: "",
      status: "pending"
    });

    loadCases();
  };

  const updateStatus = async (id, status) => {
    await updateDoc(doc(db, "cases", id), { status });
    loadCases();
  };

  const exportCSV = () => {
    const headers = ["Case ID", "Name", "Age", "Address", "Status"];
    const rows = cases.map(c => [c.case_id, c.name, c.age, c.address, c.status]);

    const csv = "data:text/csv;charset=utf-8," +
      [headers, ...rows].map(r => r.join(",")).join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csv);
    link.download = "cases.csv";
    link.click();
  };

  const filteredCases = cases.filter(c =>
    c.case_id?.toLowerCase().includes(search.toLowerCase())
  );

  // ================= LOADING =================
  if (loading) {
    return <div className="h-screen flex items-center justify-center">Loading...</div>;
  }

  // ================= LOGIN + REGISTER =================
  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-6 shadow w-80 rounded">

          {/* TABS */}
          <div className="flex mb-3 border-b">
            <button onClick={() => setMode("login")}
              className={`flex-1 p-2 ${mode === "login" ? "border-b-2 border-blue-500 font-bold" : ""}`}>
              Login
            </button>

            <button onClick={() => setMode("register")}
              className={`flex-1 p-2 ${mode === "register" ? "border-b-2 border-green-500 font-bold" : ""}`}>
              Register
            </button>
          </div>

          {/* LOGIN */}
          {mode === "login" && (
            <>
              <input className="border p-2 w-full mb-2" placeholder="Email"
                onChange={(e) => setEmail(e.target.value)} />

              <input className="border p-2 w-full mb-2" type="password" placeholder="Password"
                onChange={(e) => setPassword(e.target.value)} />

              <button onClick={login} className="bg-blue-500 text-white w-full p-2">
                Login
              </button>
            </>
          )}

          {/* REGISTER */}
          {mode === "register" && (
            <>
              <input className="border p-2 w-full mb-2" placeholder="Full Name"
                onChange={(e) => setFullName(e.target.value)} />

              <input className="border p-2 w-full mb-2" placeholder="Email"
                onChange={(e) => setEmail(e.target.value)} />

              <input className="border p-2 w-full mb-2" type="password" placeholder="Password"
                onChange={(e) => setPassword(e.target.value)} />

              <input className="border p-2 w-full mb-2" placeholder="Location"
                onChange={(e) => setLocation(e.target.value)} />

              <input className="border p-2 w-full mb-2" placeholder="Designation"
                onChange={(e) => setDesignation(e.target.value)} />

              <button onClick={register} className="bg-green-500 text-white w-full p-2">
                Register
              </button>
            </>
          )}

        </div>
      </div>
    );
  }

  // ================= DASHBOARD =================
  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* SIDEBAR */}
      <div className="w-64 bg-white shadow p-4 space-y-2">
        <h2 className="font-bold text-lg">Dashboard</h2>

        <button onClick={() => setPage("profile")} className="w-full text-left p-2 hover:bg-gray-100">
          Profile
        </button>

        <button onClick={() => setPage("add")} className="w-full text-left p-2 hover:bg-gray-100">
          Add Case
        </button>

        <button onClick={() => setPage("cases")} className="w-full text-left p-2 hover:bg-gray-100">
          Cases
        </button>

        <button onClick={exportCSV} className="w-full text-left p-2 hover:bg-gray-100">
          Export CSV
        </button>

        <button onClick={logout} className="bg-red-500 text-white w-full p-2 mt-4">
          Logout
        </button>
      </div>

      {/* MAIN */}
      <div className="flex-1 p-6">

        {/* PROFILE */}
        {page === "profile" && (
          <div className="bg-white p-4 shadow rounded">
            <h2 className="font-bold mb-2">Profile</h2>
            <p>Email: {user.email}</p>
            <p>Role: {role}</p>
          </div>
        )}

        {/* ADD CASE */}
        {page === "add" && (
          <div className="bg-white p-4 shadow rounded">
            <h2 className="font-bold mb-3">Add Case</h2>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">

              <input className="border p-2" placeholder="Case ID"
                onChange={(e) => setForm({ ...form, case_id: e.target.value })} />

              <input className="border p-2" placeholder="Name"
                onChange={(e) => setForm({ ...form, name: e.target.value })} />

              <input className="border p-2" placeholder="Age"
                onChange={(e) => setForm({ ...form, age: e.target.value })} />

              <input className="border p-2" placeholder="Address"
                onChange={(e) => setForm({ ...form, address: e.target.value })} />

            </div>

            <button onClick={addCase} className="bg-blue-500 text-white w-full mt-3 p-2">
              Save Case
            </button>
          </div>
        )}

        {/* CASE TABLE */}
        {page === "cases" && (
          <div className="bg-white p-4 shadow rounded">

            <input
              className="border p-2 w-full mb-3"
              placeholder="Search Case ID"
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="overflow-x-auto">
              <table className="min-w-[700px] w-full text-sm">

                <thead className="bg-gray-200">
                  <tr>
                    <th className="p-2">Case ID</th>
                    <th className="p-2">Name</th>
                    <th className="p-2">Age</th>
                    <th className="p-2">Address</th>
                    <th className="p-2">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCases.map(c => (
                    <tr key={c.id} className="border-b text-center">

                      <td className="p-2">{c.case_id}</td>
                      <td className="p-2">{c.name}</td>
                      <td className="p-2">{c.age}</td>
                      <td className="p-2">{c.address}</td>

                      <td className="p-2">
                        <select
                          value={c.status}
                          onChange={(e) => updateStatus(c.id, e.target.value)}
                          className="border p-1"
                        >
                          <option>pending</option>
                          <option>approved</option>
                          <option>rejected</option>
                        </select>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}