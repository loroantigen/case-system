import { useState } from "react";
import { createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { auth, db } from "./firebase"; // Ensure 'db' is exported from your firebase.js
import { doc, setDoc } from "firebase/firestore";

export default function Register({ switchPage }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [facility, setFacility] = useState("");

  const register = async () => {
    try {
      // Step 1: Create user in Firebase Authentication
      const res = await createUserWithEmailAndPassword(auth, email, password);
      const user = res.user;

      // Step 2: Create the user profile in Firestore
      // This is what the "Admin Approval" tab looks for!
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: email,
        fullName: fullName,
        facility: facility,      // This is the "HC Site"
        role: "encoder",         // Default role
        status: "pending",       // MUST be pending for approval tab
        createdAt: new Date().toISOString()
      });

      // Step 3: Sign them out (so they can't enter until approved)
      await signOut(auth);

      alert("Registration Successful! Please wait for Admin Approval.");
      switchPage("login");

    } catch (err) {
      console.error(err);
      alert("Error: " + err.message);
    }
  };

  return (
    <div className="p-10 bg-white shadow-xl rounded-xl">
       <h2 className="text-xl font-bold mb-4">Register New Account</h2>
       <input className="border p-2 w-full mb-2" placeholder="Full Name" onChange={e => setFullName(e.target.value)} />
       <input className="border p-2 w-full mb-2" placeholder="Email" onChange={e => setEmail(e.target.value)} />
       <input className="border p-2 w-full mb-2" type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />
       <input className="border p-2 w-full mb-2" placeholder="Facility (HC Site)" onChange={e => setFacility(e.target.value)} />
       <button onClick={register} className="bg-blue-600 text-white w-full py-2 rounded font-bold">Register</button>
    </div>
  );
}