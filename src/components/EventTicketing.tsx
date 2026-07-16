import { useState, useEffect } from "react";
import { 
  Plus, 
  Trash2, 
  UserCheck, 
  Ticket, 
  Search, 
  RefreshCw,
  QrCode,
  CheckCircle,
  XCircle,
  Mail
} from "lucide-react";
import { TicketAttendee } from "../types";

export default function EventTicketing() {
  const [attendees, setAttendees] = useState<TicketAttendee[]>([]);
  const [loading, setLoading] = useState(false);

  // Form states
  const [name, setName] = useState("Jane Doe");
  const [email, setEmail] = useState("jane@gmail.com");
  const [ticketType, setTicketType] = useState("VIP All-Access Pass");

  useEffect(() => {
    fetchAttendees();
  }, []);

  const fetchAttendees = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/tickets");
      const data = await res.json();
      setAttendees(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterAttendee = async () => {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, ticketType })
      });
      await res.json();
      setName("");
      setEmail("");
      fetchAttendees();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleCheckedIn = async (id: string, currentStatus: boolean) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/tickets/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkedIn: !currentStatus })
      });
      await res.json();
      fetchAttendees();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const deleteAttendee = async (id: string) => {
    try {
      await fetch(`/api/tickets/${id}`, { method: "DELETE" });
      fetchAttendees();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight font-sans">Event Ticketing & Access</h2>
        <p className="text-slate-500 text-sm">Issue branded vector ticket badges, supervise registration rosters, check in guests, and scan access passes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* ENROLL FORM LEFT */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-100 p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <Ticket className="w-4.5 h-4.5 text-indigo-600" />
            Issue Entry Pass
          </h3>

          <div className="space-y-3.5 text-xs text-slate-700">
            <div className="space-y-1">
              <label className="font-bold uppercase text-[10px] text-slate-500">Attendee Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none"
                placeholder="Jane Doe"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold uppercase text-[10px] text-slate-500">E-mail Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none"
                placeholder="jane@gmail.com"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold uppercase text-[10px] text-slate-500">Ticket Category</label>
              <select
                value={ticketType}
                onChange={(e) => setTicketType(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none text-xs"
              >
                <option value="VIP All-Access Pass">VIP All-Access Pass</option>
                <option value="General Admission">General Admission</option>
                <option value="Speaker Badge">Speaker/Press Pass</option>
              </select>
            </div>

            <button
              onClick={handleRegisterAttendee}
              disabled={loading || !name.trim() || !email.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Register Attendee Ticket
            </button>
          </div>
        </div>

        {/* LIST REGISTER RIGHT */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Roster Checklist</h3>
              <p className="text-xs text-slate-500">Attendee tickets linked with QR Check-In verification codes.</p>
            </div>
            <button
              onClick={fetchAttendees}
              className="p-2 hover:bg-slate-50 text-slate-500 rounded-lg cursor-pointer transition"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {attendees.length === 0 ? (
            <p className="text-center py-12 text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              No attendees registered yet in this event roster. Register attendees using the left form!
            </p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-150">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600">
                    <th className="p-4">Guest Info</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Access Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-800">
                  {attendees.map((att) => (
                    <tr key={att.id} className="hover:bg-slate-50/50 transition">
                      <td className="p-4">
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-900 block">{att.name}</span>
                          <span className="text-[10px] text-slate-500 block font-mono">{att.email}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-100 rounded text-[10px] font-bold text-indigo-700">
                          {att.ticketType}
                        </span>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => toggleCheckedIn(att.id, att.checkedIn)}
                          className={`px-3 py-1 text-[10px] font-bold rounded-lg cursor-pointer transition flex items-center gap-1 border ${
                            att.checkedIn 
                              ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
                              : "bg-amber-50 border-amber-200 text-amber-800"
                          }`}
                        >
                          {att.checkedIn ? (
                            <>
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Check-In OK
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5 text-amber-600" /> Offline / Absent
                            </>
                          )}
                        </button>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => deleteAttendee(att.id)}
                            className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-600 rounded transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
