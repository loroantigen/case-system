import { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "./firebase";

export default function AddCase() {
  const [form, setForm] = useState({
    case_id: "",
    name: "",
    age: "",
    address: "",
    status: "pending",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const saveCase = async () => {
    await addDoc(collection(db, "cases"), form);
    alert("Case added!");
  };

  return (
    <div className="p-4 bg-white shadow rounded">
      <h2 className="font-bold mb-2">Add Case</h2>

      <input name="case_id" placeholder="Case ID" onChange={handleChange} className="border p-2 w-full mb-2" />
      <input name="name" placeholder="Name" onChange={handleChange} className="border p-2 w-full mb-2" />
      <input name="age" placeholder="Age" onChange={handleChange} className="border p-2 w-full mb-2" />
      <input name="address" placeholder="Address" onChange={handleChange} className="border p-2 w-full mb-2" />

      <button onClick={saveCase} className="bg-green-500 text-white px-4 py-2">
        Save
      </button>
    </div>
  );
}