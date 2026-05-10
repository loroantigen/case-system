import { useState, useEffect } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "firebase/auth";

import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc
} from "firebase/firestore";

import { auth, db } from "./firebase";

export default function App() {
  const [email, setEmail] = useState("");

  const [searchId, setSearchId] = useState("");
const [filteredCases, setFilteredCases] = useState([]);
  const [password, setPassword] = useState("");

  const [user, setUser] = useState(null);

  const [cases, setCases] = useState([]);

  const [form, setForm] = useState({
    case_id: "",
    name: "",
    age: "",
    address: "",
    status: "pending"
  });

  // AUTH STATE
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) loadCases();
    });

    return () => unsub();
  }, []);

  // LOGIN
  const login = async () => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  // REGISTER
  const register = async () => {
    await createUserWithEmailAndPassword(auth, email, password);
  };

  // LOGOUT
  const logout = async () => {
    await signOut(auth);
  };

  // ADD CASE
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

  // LOAD CASES
  const loadCases = async () => {
    const snap = await getDocs(collection(db, "cases"));
    const data = snap.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    setCases(data);
  };

  // UPDATE STATUS
  const updateStatus = async (id, status) => {
    const ref = doc(db, "cases", id);
    await updateDoc(ref, { status });
    loadCases();
  };

  // SEARCH
  const searchCase = () => {
  const result = cases.filter((c) =>
    c.case_id.toLowerCase().includes(searchId.toLowerCase())
  );

  setFilteredCases(result);
};

  // NOT LOGGED IN UI
  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-6 shadow w-80">

          <h1 className="font-bold mb-4">Login / Register</h1>

          <input
            className="border p-2 w-full mb-2"
            placeholder="Email"
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            className="border p-2 w-full mb-2"
            placeholder="Password"
            type="password"
            onChange={(e) => setPassword(e.target.value)}
          />

          <button onClick={login} className="bg-blue-500 text-white w-full p-2 mb-2">
            Login
          </button>

          <button onClick={register} className="bg-green-500 text-white w-full p-2">
            Register
          </button>

        </div>
      </div>
    );
  }

  // DASHBOARD
  return (
    <div className="p-6">

      <div className="flex justify-between">
        <h1 className="text-xl font-bold">
          Case System Dashboard
        </h1>

        <button onClick={logout} className="bg-red-500 text-white px-3">
          Logout
        </button>
      </div>

      {/* ADD CASE FORM */}
      <div className="bg-gray-100 p-4 mt-4">
        <h2 className="font-bold mb-2">Add Case</h2>

        <input
          className="border p-2 mr-2"
          placeholder="Case ID"
          value={form.case_id}
          onChange={(e) => setForm({ ...form, case_id: e.target.value })}
        />

        <input
          className="border p-2 mr-2"
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <input
          className="border p-2 mr-2"
          placeholder="Age"
          value={form.age}
          onChange={(e) => setForm({ ...form, age: e.target.value })}
        />

        <input
          className="border p-2 mr-2"
          placeholder="Address"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
        />

        <button onClick={addCase} className="bg-blue-500 text-white px-4 py-2">
          Save
        </button>
      </div>
<div className="mt-4 flex gap-2">
  <input
    className="border p-2"
    placeholder="Search Case ID"
    value={searchId}
    onChange={(e) => setSearchId(e.target.value)}
  />

  <button
    onClick={searchCase}
    className="bg-blue-500 text-white px-4"
  >
    Search
  </button>

  <button
    onClick={() => {
      setFilteredCases([]);
      setSearchId("");
    }}
    className="bg-gray-400 text-white px-4"
  >
    Reset
  </button>
</div>



      {/* CASE LIST */}
{/* CASE LIST - ADMIN TABLE */}
<div className="mt-6">

  <h2 className="font-bold text-lg mb-3">
    Cases (Admin Table)
  </h2>

  <div className="overflow-x-auto">
    <table className="w-full border bg-white shadow">

      {/* HEADER */}
      <thead className="bg-gray-200">
        <tr>
          <th className="border p-2">Case ID</th>
          <th className="border p-2">Name</th>
          <th className="border p-2">Age</th>
          <th className="border p-2">Address</th>
          <th className="border p-2">Status</th>
        </tr>
      </thead>

      {/* BODY */}
      <tbody>

        {(cases).map((c) => (
          <tr key={c.id} className="text-center">

            {/* Case ID */}
            <td className="border p-2 font-bold">
              {c.case_id}
            </td>

            {/* Name */}
            <td className="border p-2">
              {c.name}
            </td>

            {/* Age */}
            <td className="border p-2">
              {c.age}
            </td>

            {/* Address */}
            <td className="border p-2">
              {c.address}
            </td>

            {/* STATUS EDITABLE */}
            <td className="border p-2">

              <select
                value={c.status}
                onChange={(e) =>
                  updateStatus(c.id, e.target.value)
                }
                className="border p-1"
              >
                <option value="pending">pending</option>
                <option value="approved">approved</option>
                <option value="rejected">rejected</option>
              </select>

            </td>

          </tr>
        ))}

      </tbody>
    </table>
  </div>
</div>

    </div>
  );
}