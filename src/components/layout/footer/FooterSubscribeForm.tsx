"use client"

import { useState } from "react";
import { FaArrowRightLong } from "react-icons/fa6";

export default function FooterSubscribeForm() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setEmail(value);
        setError(emailRegex.test(value) ? "" : "Invalid email format");
        setNotice("");
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!email || !emailRegex.test(email)) {
            setError("Invalid email format");
            return;
        }

        setNotice("Static-only build: please email sales@w3era.com to subscribe.");
    };

    return (
        <div className="w-full">
            <div className="block sm:flex justify-between gap-4 w-full">
                <input
                    name="email"
                    value={email}
                    onChange={handleChange}
                    type="email"
                    placeholder='Email Address'
                    aria-invalid={error ? "true" : "false"}
                    className='py-3 px-5 text-homegrey bg-white w-full rounded-lg border-none outline-hidden'
                />
                <button
                    type="button"
                    onClick={handleSubmit}
                    className='flex items-center mt-4 sm:mt-0 h-[50px] justify-end px-8 text-white rounded-lg py-3 text-[18px] group bg-pinkdarker transition duration-300'
                >
                    <span className='transition-transform duration-200 group-hover:-translate-x-2'>Subscribe</span>
                    <FaArrowRightLong className='text-[20px] opacity-0 group-hover:opacity-100 transition duration-300 group-hover:translate-x-2' />
                </button>
            </div>
            {notice && <p className="mt-2 text-xs text-white/90">{notice}</p>}
        </div>
    );
}
