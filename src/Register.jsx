import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "./firebase";

export default function Register({ switchPage }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const register = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 shadow rounded w-80">
        <h2 className="text-xl font-bold mb-4">Register</h2>

        <input
          className="border p-2 w-full mb-2"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          className="border p-2 w-full mb-2"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={register}
          className="bg-green-500 text-white w-full p-2"
        >
          Register
        </button>

        <p
          className="text-sm mt-2 text-blue-500 cursor-pointer"
          onClick={() => switchPage("login")}
        >
          Back to login
        </p>
      </div>
    </div>
  );
}import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signOut
} from "firebase/auth";
import { auth, db } from "./firebase";
import { doc, setDoc } from "firebase/firestore";

export default function Register({ switchPage }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [fullName, setFullName] = useState("");
  const [location, setLocation] = useState("");
  const [designation, setDesignation] = useState("");

  const register = async () => {
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);

      await setDoc(doc(db, "users", res.user.uid), {
        uid: res.user.uid,
        email: res.user.email,
        fullName,
        locationAssigned: location,
        designation,
        role: "encoder",
        status: "pending"
      });

      await signOut(auth);

      alert("Registered! Wait for admin approval.");
      switchPage("login");

    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 shadow w-80">

        <h1 className="font-bold mb-4">Register</h1>

        <input
          className="border p-2 w-full mb-2"
          placeholder="Full Name"
          onChange={(e) => setFullName(e.target.value)}
        />

        <input
          className="border p-2 w-full mb-2"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="border p-2 w-full mb-2"
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <input
          className="border p-2 w-full mb-2"
          placeholder="Assigned Location"
          onChange={(e) => setLocation(e.target.value)}
        />

        <input
          className="border p-2 w-full mb-2"
          placeholder="Designation"
          onChange={(e) => setDesignation(e.target.value)}
        />

        <button
          onClick={register}
          className="bg-green-500 text-white w-full p-2 mb-2"
        >
          Register
        </button>

        <p
          className="text-sm text-center text-blue-600 cursor-pointer"
          onClick={() => switchPage("login")}
        >
          Already have account? Login
        </p>

      </div>
    </div>
  );
}