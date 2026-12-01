import { useCallback, useEffect, useRef, useState } from "react";
import QrScanner from "qr-scanner";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faCamera, faCheckCircle, faCircleExclamation, faCircleXmark, faKeyboard,
    faMagnifyingGlass, faRightFromBracket, faSpinner, faStop,
} from "@fortawesome/free-solid-svg-icons";
import { supabase } from "../utils/supabase";

const CODE_PATTERN = /TC26-?[A-Z0-9]{6}/i;

function formatTime(iso) {
    if (!iso) return "";
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/* ------------------------------------------------------------------ */
/* Staff login                                                         */
/* ------------------------------------------------------------------ */
function StaffLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setError(error.message);
        setLoading(false);
    };

    return (
        <div className="max-w-md mx-auto px-4 pt-24 pb-20">
            <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
                <h1 className="text-3xl font-black text-gray-900 mb-1">Registration Desk</h1>
                <p className="text-gray-600 mb-6">Staff sign-in for Teens Connect check-in.</p>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="email" required autoComplete="username" placeholder="Staff email"
                        value={email} onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
                    />
                    <input
                        type="password" required autoComplete="current-password" placeholder="Password"
                        value={password} onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
                    />
                    {error && <p className="text-red-600 text-sm font-semibold">{error}</p>}
                    <button
                        type="submit" disabled={loading}
                        className="w-full bg-green-700 text-white font-bold py-3 rounded-xl hover:bg-green-800 transition disabled:opacity-60"
                    >
                        {loading ? <FontAwesomeIcon icon={faSpinner} spin /> : "Sign in"}
                    </button>
                </form>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Result banner after a scan / code entry                             */
/* ------------------------------------------------------------------ */
function ResultCard({ result }) {
    if (!result) return null;

    if (result.status === "error") {
        return (
            <div className="rounded-2xl p-5 bg-red-50 border-2 border-red-300 text-red-800 font-semibold">
                {result.message}
            </div>
        );
    }

    const styles = {
        checked_in: { box: "bg-green-50 border-green-400", icon: faCheckCircle, iconColor: "text-green-600", title: "Checked in. Welcome!" },
        already_checked_in: { box: "bg-amber-50 border-amber-400", icon: faCircleExclamation, iconColor: "text-amber-500", title: "Already checked in" },
        not_found: { box: "bg-red-50 border-red-400", icon: faCircleXmark, iconColor: "text-red-600", title: "Ticket not found" },
    }[result.status];

    return (
        <div className={`rounded-2xl p-5 border-2 ${styles.box}`}>
            <div className="flex items-start gap-4">
                <FontAwesomeIcon icon={styles.icon} className={`text-4xl ${styles.iconColor} shrink-0`} />
                <div className="min-w-0">
                    <p className="text-xl font-black text-gray-900">{styles.title}</p>
                    {result.full_name && <p className="text-2xl font-extrabold text-gray-900 break-words">{result.full_name}</p>}
                    <p className="font-mono text-gray-700">{result.ticket_code}</p>
                    {result.full_name && (
                        <p className="text-sm text-gray-600 mt-1 capitalize">
                            Age {result.age} · {result.gender}
                        </p>
                    )}
                    {result.status === "already_checked_in" && (
                        <p className="text-sm text-amber-800 font-semibold mt-2">
                            First checked in at {formatTime(result.checked_in_at)}
                            {result.checked_in_by ? ` by ${result.checked_in_by}` : ""}. Possible duplicate ticket.
                        </p>
                    )}
                    {result.status === "not_found" && (
                        <p className="text-sm text-red-800 mt-2">Check the code, or search by name below.</p>
                    )}
                </div>
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Camera QR scanner                                                   */
/* ------------------------------------------------------------------ */
function Scanner({ onCode }) {
    const videoRef = useRef(null);
    const scannerRef = useRef(null);
    const [active, setActive] = useState(false);
    const [camError, setCamError] = useState("");

    useEffect(() => {
        if (!active || !videoRef.current) return;
        const scanner = new QrScanner(videoRef.current, (res) => onCode(res.data), {
            returnDetailedScanResult: true,
            highlightScanRegion: true,
            highlightCodeOutline: true,
            preferredCamera: "environment",
            maxScansPerSecond: 5,
        });
        scannerRef.current = scanner;
        scanner.start().catch((err) => {
            console.error(err);
            setCamError("Couldn't open the camera. Allow camera access, and make sure the site is opened over https.");
            setActive(false);
        });
        return () => {
            scanner.stop();
            scanner.destroy();
            scannerRef.current = null;
        };
    }, [active, onCode]);

    return (
        <div>
            <div className={`relative rounded-2xl overflow-hidden bg-black ${active ? "" : "hidden"}`}>
                <video ref={videoRef} className="w-full aspect-square object-cover" muted playsInline />
            </div>
            {camError && <p className="text-red-600 text-sm font-semibold mt-2">{camError}</p>}
            <button
                onClick={() => { setCamError(""); setActive((a) => !a); }}
                className={`mt-3 w-full font-bold py-4 rounded-xl transition flex justify-center items-center gap-2 text-lg ${
                    active ? "bg-gray-800 text-white hover:bg-gray-900" : "bg-orange-500 text-white hover:bg-orange-600"
                }`}
            >
                <FontAwesomeIcon icon={active ? faStop : faCamera} />
                {active ? "Stop camera" : "Start QR scanner"}
            </button>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Check-in desk                                                       */
/* ------------------------------------------------------------------ */
function CheckInDesk({ session }) {
    const [isStaff, setIsStaff] = useState(null);
    const [stats, setStats] = useState(null);
    const [result, setResult] = useState(null);
    const [busy, setBusy] = useState(false);
    const [manualCode, setManualCode] = useState("");
    const [query, setQuery] = useState("");
    const [matches, setMatches] = useState([]);
    const [recent, setRecent] = useState([]);
    const lastScan = useRef({ code: "", at: 0 });
    const busyRef = useRef(false);

    const refreshStats = useCallback(async () => {
        const { data } = await supabase.rpc("checkin_stats");
        if (data) setStats(data);
    }, []);

    useEffect(() => {
        supabase.rpc("is_staff").then(({ data }) => setIsStaff(Boolean(data)));
    }, []);

    useEffect(() => {
        if (!isStaff) return;
        const first = setTimeout(refreshStats, 0);
        const t = setInterval(refreshStats, 15000); // keep counts fresh across multiple desks
        return () => { clearTimeout(first); clearInterval(t); };
    }, [isStaff, refreshStats]);

    const checkIn = useCallback(async (rawCode) => {
        if (busyRef.current) return null;
        busyRef.current = true;
        setBusy(true);
        try {
            const { data, error } = await supabase.rpc("check_in", { p_code: rawCode });
            if (error) {
                setResult({ status: "error", message: error.message });
                return null;
            }
            setResult(data);
            if (navigator.vibrate) navigator.vibrate(data.status === "checked_in" ? 80 : [80, 60, 80]);
            if (data.status === "checked_in") {
                setRecent((r) => [data, ...r].slice(0, 10));
                refreshStats();
            }
            return data;
        } finally {
            busyRef.current = false;
            setBusy(false);
        }
    }, [refreshStats]);

    // Called many times per second while a QR is in view, so ignore repeats
    const handleScan = useCallback((text) => {
        const match = String(text).match(CODE_PATTERN);
        if (!match) {
            setResult({ status: "error", message: "That QR code is not a Teens Connect ticket." });
            return;
        }
        const code = match[0].toUpperCase();
        const now = Date.now();
        if (code === lastScan.current.code && now - lastScan.current.at < 5000) return;
        lastScan.current = { code, at: now };
        checkIn(code);
    }, [checkIn]);

    const handleManual = (e) => {
        e.preventDefault();
        if (manualCode.trim()) checkIn(manualCode.trim());
        setManualCode("");
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        const { data, error } = await supabase.rpc("search_registrations", { p_query: query });
        if (error) setResult({ status: "error", message: error.message });
        else setMatches(data || []);
    };

    if (isStaff === null) {
        return <div className="pt-32 text-center text-gray-500"><FontAwesomeIcon icon={faSpinner} spin /> Loading…</div>;
    }

    if (!isStaff) {
        return (
            <div className="max-w-md mx-auto px-4 pt-24 pb-20 text-center">
                <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
                    <h1 className="text-2xl font-black mb-2">Not authorised</h1>
                    <p className="text-gray-600 mb-6">
                        {session.user.email} isn't on the staff list. Ask an organiser to add you.
                    </p>
                    <button onClick={() => supabase.auth.signOut()} className="text-orange-600 font-bold underline">Sign out</button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-xl mx-auto px-4 pt-8 pb-20 space-y-6">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900">Check-in</h1>
                    <p className="text-sm text-gray-500 truncate">{session.user.email}</p>
                </div>
                <button
                    onClick={() => supabase.auth.signOut()}
                    className="text-gray-500 hover:text-gray-800 font-semibold flex items-center gap-2"
                >
                    <FontAwesomeIcon icon={faRightFromBracket} /> Sign out
                </button>
            </div>

            {stats && (
                <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="bg-green-900 text-white rounded-2xl p-4">
                        <p className="text-3xl font-black">{stats.checked_in}</p>
                        <p className="text-xs uppercase tracking-wider text-green-200 font-bold">Checked in</p>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-2xl p-4">
                        <p className="text-3xl font-black text-gray-900">{stats.registered}</p>
                        <p className="text-xs uppercase tracking-wider text-gray-500 font-bold">Registered</p>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-2xl p-4">
                        <p className="text-3xl font-black text-gray-900">{stats.registered - stats.checked_in}</p>
                        <p className="text-xs uppercase tracking-wider text-gray-500 font-bold">Still to come</p>
                    </div>
                </div>
            )}

            <Scanner onCode={handleScan} />

            {busy && <p className="text-center text-gray-500"><FontAwesomeIcon icon={faSpinner} spin /> Checking…</p>}
            <ResultCard result={result} />

            {/* Manual code entry */}
            <form onSubmit={handleManual} className="bg-white p-5 rounded-2xl border border-gray-200">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                    <FontAwesomeIcon icon={faKeyboard} className="mr-2" />Enter ticket code
                </label>
                <div className="flex gap-2">
                    <input
                        value={manualCode} onChange={(e) => setManualCode(e.target.value)}
                        placeholder="TC26-XXXXXX" autoCapitalize="characters" autoComplete="off"
                        className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-gray-300 font-mono uppercase focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
                    />
                    <button type="submit" disabled={busy} className="bg-green-700 text-white font-bold px-5 rounded-xl hover:bg-green-800 disabled:opacity-60">
                        Verify
                    </button>
                </div>
            </form>

            {/* Lookup for lost tickets */}
            <form onSubmit={handleSearch} className="bg-white p-5 rounded-2xl border border-gray-200">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                    <FontAwesomeIcon icon={faMagnifyingGlass} className="mr-2" />Lost ticket? Search by name, phone or email
                </label>
                <div className="flex gap-2">
                    <input
                        value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. Ada or 0801…"
                        className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none"
                    />
                    <button type="submit" className="bg-gray-800 text-white font-bold px-5 rounded-xl hover:bg-gray-900">Search</button>
                </div>
                {matches.length > 0 && (
                    <ul className="mt-4 divide-y divide-gray-100">
                        {matches.map((m) => (
                            <li key={m.ticket_code} className="py-3 flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="font-bold text-gray-900 truncate">{m.full_name}</p>
                                    <p className="text-xs text-gray-500 truncate">{m.phone} · {m.email}</p>
                                    <p className="text-xs font-mono text-gray-600">{m.ticket_code}</p>
                                </div>
                                {m.checked_in_at ? (
                                    <span className="text-xs font-bold text-amber-700 bg-amber-100 px-3 py-1 rounded-full shrink-0">
                                        In at {formatTime(m.checked_in_at)}
                                    </span>
                                ) : (
                                    <button
                                        onClick={async () => {
                                            const res = await checkIn(m.ticket_code);
                                            if (res?.checked_in_at) {
                                                setMatches((list) => list.map((x) =>
                                                    x.ticket_code === m.ticket_code ? { ...x, checked_in_at: res.checked_in_at } : x));
                                            }
                                        }}
                                        className="text-sm font-bold text-white bg-green-700 hover:bg-green-800 px-4 py-2 rounded-xl shrink-0"
                                    >
                                        Check in
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </form>

            {recent.length > 0 && (
                <div className="bg-white p-5 rounded-2xl border border-gray-200">
                    <p className="text-sm font-bold text-gray-700 mb-2">Checked in on this device</p>
                    <ul className="text-sm divide-y divide-gray-100">
                        {recent.map((r) => (
                            <li key={r.ticket_code} className="py-2 flex justify-between gap-3">
                                <span className="truncate">{r.full_name}</span>
                                <span className="text-gray-500 shrink-0">{formatTime(r.checked_in_at)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

export default function CheckIn() {
    const [session, setSession] = useState(undefined);

    useEffect(() => {
        supabase.auth.getSession().then(({ data }) => setSession(data.session));
        const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
        return () => sub.subscription.unsubscribe();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50">
            {session === undefined ? null : session ? <CheckInDesk session={session} /> : <StaffLogin />}
        </div>
    );
}
