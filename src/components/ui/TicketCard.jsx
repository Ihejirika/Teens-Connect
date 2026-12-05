import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload, faTicket } from "@fortawesome/free-solid-svg-icons";

const QR_OPTIONS = { errorCorrectionLevel: "M", margin: 1, width: 512, color: { dark: "#052e16", light: "#ffffff" } };

// Draws a shareable ticket image (name, code, QR) and returns a PNG data URL
async function buildTicketImage(fullName, ticketCode) {
    const W = 800, H = 1100;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);

    // Header band
    ctx.fillStyle = "#14532d";
    ctx.fillRect(0, 0, W, 220);
    ctx.fillStyle = "#f97316";
    ctx.fillRect(0, 220, W, 12);

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 64px system-ui, sans-serif";
    ctx.fillText("TEENS CONNECT 2027", W / 2, 110);
    ctx.font = "600 30px system-ui, sans-serif";
    ctx.fillStyle = "#bbf7d0";
    ctx.fillText("ADMIT ONE · FREE TICKET", W / 2, 170);

    // Name
    ctx.fillStyle = "#111827";
    ctx.font = "800 48px system-ui, sans-serif";
    let name = fullName;
    while (ctx.measureText(name).width > W - 100 && name.length > 4) name = name.slice(0, -2);
    if (name !== fullName) name = name.trimEnd() + "…";
    ctx.fillText(name, W / 2, 320);

    // QR
    const qrUrl = await QRCode.toDataURL(ticketCode, QR_OPTIONS);
    const img = new Image();
    await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = qrUrl;
    });
    ctx.drawImage(img, (W - 520) / 2, 370, 520, 520);

    // Code
    ctx.fillStyle = "#14532d";
    ctx.font = "800 64px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(ticketCode, W / 2, 970);
    ctx.fillStyle = "#6b7280";
    ctx.font = "500 26px system-ui, sans-serif";
    ctx.fillText("Show this QR code at the registration desk", W / 2, 1030);

    return canvas.toDataURL("image/png");
}

export default function TicketCard({ fullName, ticketCode }) {
    const [qrSrc, setQrSrc] = useState("");

    useEffect(() => {
        QRCode.toDataURL(ticketCode, QR_OPTIONS).then(setQrSrc).catch(console.error);
    }, [ticketCode]);

    const handleDownload = async () => {
        try {
            const url = await buildTicketImage(fullName, ticketCode);
            const a = document.createElement("a");
            a.href = url;
            a.download = `teens-connect-ticket-${ticketCode}.png`;
            a.click();
        } catch (err) {
            console.error(err);
            alert("Could not create the ticket image. Please take a screenshot instead.");
        }
    };

    return (
        <div className="rounded-2xl border-2 border-dashed border-green-700/30 overflow-hidden text-left">
            <div className="bg-green-900 text-white px-6 py-4 flex items-center gap-3">
                <FontAwesomeIcon icon={faTicket} className="text-orange-400 text-xl" />
                <div>
                    <p className="font-black tracking-tight leading-tight">TEENS CONNECT 2027</p>
                    <p className="text-green-200 text-xs font-semibold tracking-wider">ADMIT ONE · FREE TICKET</p>
                </div>
            </div>

            <div className="p-6 flex flex-col items-center">
                <p className="text-xl font-extrabold text-gray-900 text-center break-words max-w-full">{fullName}</p>

                <div className="my-5 bg-white p-2 rounded-xl border border-gray-200">
                    {qrSrc ? (
                        <img src={qrSrc} alt={`QR code for ticket ${ticketCode}`} className="w-56 h-56" />
                    ) : (
                        <div className="w-56 h-56 bg-gray-100 animate-pulse rounded" />
                    )}
                </div>

                <p className="text-xs uppercase tracking-widest text-gray-500 font-bold">Your ticket code</p>
                <p className="font-mono text-3xl font-black text-green-800 tracking-wider select-all">{ticketCode}</p>

                <button
                    onClick={handleDownload}
                    className="mt-6 w-full bg-green-700 text-white font-bold py-3 rounded-xl hover:bg-green-800 transition flex justify-center items-center gap-2"
                >
                    <FontAwesomeIcon icon={faDownload} />
                    Download ticket
                </button>
                <p className="mt-3 text-sm text-gray-500 text-center">
                    Save it or take a screenshot. You'll show it at the registration desk on the day.
                </p>
            </div>
        </div>
    );
}
