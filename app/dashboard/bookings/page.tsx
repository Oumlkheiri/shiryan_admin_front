"use client";

import { useEffect, useState, useCallback } from "react";
import { X, CheckCircle, XCircle } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { FilterBar } from "@/components/ui/FilterBar";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { api } from "@/lib/api";
import { useT } from "@/components/layout/LangProvider";
import { translateRegionName } from "@/lib/i18n";
import type { Booking, FilterOptions } from "@/types";

const CENTERS = ["CNTS", "CNMC", "CHN", "CRTS – Kiffa"];

const STATUS_STYLES: Record<Booking["status"], string> = {
  pending: "bg-sand text-amber",
  confirmed: "bg-success-light text-success",
  cancelled: "bg-primary-light text-primary",
  done: "bg-success-light text-success",
};

const MOCK_BOOKINGS: Booking[] = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  userId: `U${i + 1}`,
  userName: ["Mohamed Ould Cheikh", "Fatima Mint Ahmed", "Ibrahima Diallo", "Mariam Ba", "Ahmed Ould Brahim"][i % 5],
  userPhone: `+222 2${i % 9} ${String(100000 + i * 11111).slice(0, 6)}`,
  centerId: ["cnts", "cnmc", "chn", "crts-kiffa"][i % 4],
  centerName: CENTERS[i % 4],
  region: ["Nouakchott Ouest", "Nouakchott Ouest", "Nouakchott Sud", "Assaba"][i % 4],
  city: ["Nouakchott", "Nouakchott", "Nouakchott", "Kiffa"][i % 4],
  date: new Date(2026, 5, Math.max(17, 17 + (i % 14))).toISOString().split("T")[0],
  slot: ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00"][i % 7],
  testResult: { eligible: i % 3 !== 1, risk: (["Low", "Medium", "High"] as const)[i % 3] },
  createdAt: new Date(2026, 5, 16 - (i % 5)).toISOString(),
  status: (["pending", "confirmed", "cancelled"] as const)[i % 3],
}));

function applyFilters(
  data: Booking[],
  { search, region, center, status }: { search: string; region: string; center: string; status: string }
): Booking[] {
  let r = data;
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    r = r.filter((b) => b.userName.toLowerCase().includes(q) || (b.userPhone ?? "").includes(q));
  }
  if (region) r = r.filter((b) => b.region === region);
  if (center) r = r.filter((b) => b.centerName === center || String(b.centerId) === center);
  if (status) r = r.filter((b) => b.status === status);
  return r;
}

function BookingDetailModal({ booking, onClose, onStatusChange }: {
  booking: Booking;
  onClose: () => void;
  onStatusChange: (id: string, status: Booking["status"]) => void;
}) {
  const { t } = useT();
  const [updating, setUpdating] = useState(false);

  async function handleStatus(status: Booking["status"]) {
    setUpdating(true);
    await onStatusChange(String(booking.id), status);
    setUpdating(false);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/20 backdrop-blur-sm">
      <div className="bg-white/90 backdrop-blur rounded-2xl border border-primary/10 shadow-card w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b border-primary/10">
          <div>
            <h2 className="text-lg font-black text-primary">{booking.userName}</h2>
            <p className="text-sm text-primary/50 font-semibold">{booking.userPhone ?? booking.userEmail}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-primary/5 transition-colors text-primary/40 hover:text-primary">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: t.col_center, value: `${booking.centerName} — ${booking.city}` },
              { label: t.col_date, value: new Date(booking.date + "T12:00:00").toLocaleDateString(t.date_locale, { weekday: "long", day: "numeric", month: "long" }) },
              { label: t.col_slot, value: booking.slot },
              { label: t.col_test_result, value: booking.testResult ? (booking.testResult.eligible ? t.eligible_yes : t.eligible_no) : "—" },
              { label: t.col_booked_on, value: new Date(booking.createdAt).toLocaleDateString(t.date_locale) },
              { label: t.col_status, value: t[`status_${booking.status}` as keyof typeof t] as string },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-xl bg-beige/50 px-4 py-3">
                <p className="text-xs font-black text-primary/40 uppercase tracking-[0.14em] mb-1">{label}</p>
                <p className="text-sm font-bold text-primary">{value}</p>
              </div>
            ))}
          </div>

          {booking.status === "pending" && (
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => handleStatus("confirmed")}
                disabled={updating}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-success text-white py-2.5 text-sm font-black disabled:opacity-50 hover:opacity-90 transition-opacity"
              >
                <CheckCircle className="w-4 h-4" />
                {t.btn_confirm_booking}
              </button>
              <button
                onClick={() => handleStatus("cancelled")}
                disabled={updating}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-primary/20 text-primary py-2.5 text-sm font-black disabled:opacity-50 hover:bg-primary/5 transition-colors"
              >
                <XCircle className="w-4 h-4" />
                {t.btn_cancel_booking}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BookingsPage() {
  const { t, lang } = useT();
  const [bookings, setBookings] = useState<Booking[]>(MOCK_BOOKINGS.slice(0, 20));
  const [total, setTotal] = useState(MOCK_BOOKINGS.length);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Booking | null>(null);
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("");
  const [center, setCenter] = useState("");
  const [status, setStatus] = useState("");
  const [offline, setOffline] = useState(false);
  const [actionError, setActionError] = useState(false);
  const [centerOptions, setCenterOptions] = useState<{ value: string; label: string }[]>(
    CENTERS.map((c) => ({ value: c, label: c }))
  );

  const REGIONS = [...new Set(MOCK_BOOKINGS.map((b) => b.region))];

  useEffect(() => {
    api
      .getCenters()
      .then((cs) =>
        setCenterOptions(cs.map((c) => ({ value: String(c.id), label: c.nom })))
      )
      .catch(() => {});
  }, []);

  const columns: Column<Booking>[] = [
    {
      key: "userName",
      label: t.col_donor,
      sortable: true,
      render: (b) => (
        <div>
          <p className="font-black text-primary">{b.userName}</p>
          <p className="text-xs text-primary/40">{b.userPhone ?? b.userEmail}</p>
        </div>
      ),
    },
    {
      key: "centerName",
      label: t.col_center,
      render: (b) => (
        <div>
          <p className="font-bold text-primary">{b.centerName}</p>
          <p className="text-xs text-primary/40">{translateRegionName(b.region, lang)}</p>
        </div>
      ),
    },
    {
      key: "date",
      label: t.col_date,
      sortable: true,
      render: (b) => (
        <div>
          <p className="font-bold text-primary">
            {new Date(b.date + "T12:00:00").toLocaleDateString(t.date_locale, { day: "numeric", month: "short" })}
          </p>
          <p className="text-xs text-primary/40">{b.slot}</p>
        </div>
      ),
    },
    {
      key: "testResult",
      label: t.col_test_result,
      render: (b) =>
        b.testResult ? (
          <span className={`text-xs font-black px-2 py-1 rounded-xl ${b.testResult.eligible ? "bg-success-light text-success" : "bg-primary-light text-primary"}`}>
            {b.testResult.eligible ? t.yes : t.no}
          </span>
        ) : (
          <span className="text-primary/30">—</span>
        ),
    },
    {
      key: "status",
      label: t.col_status,
      render: (b) => (
        <span className={`text-xs font-black px-2.5 py-1 rounded-xl ${STATUS_STYLES[b.status]}`}>
          {t[`status_${b.status}` as keyof typeof t] as string}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: t.col_booked_on,
      sortable: true,
      render: (b) => (
        <span className="text-primary/40 font-bold text-xs">
          {new Date(b.createdAt).toLocaleDateString(t.date_locale)}
        </span>
      ),
    },
  ];

  const load = useCallback(async () => {
    setLoading(true);
    // backend expects a numeric centerId; skip it if the option list is still the mock one
    const filters: FilterOptions = {
      page, limit: 20, search, region, status,
      centerId: /^\d+$/.test(center) ? center : "",
    };
    try {
      const res = await api.getBookings(filters);
      setBookings(res.data);
      setTotal(res.total);
      setOffline(false);
    } catch {
      setOffline(true);
      const filtered = applyFilters(MOCK_BOOKINGS, { search, region, center, status });
      const start = (page - 1) * 20;
      setBookings(filtered.slice(start, start + 20));
      setTotal(filtered.length);
    } finally {
      setLoading(false);
    }
  }, [page, search, region, center, status]);

  useEffect(() => { load(); }, [load]);

  async function handleStatusChange(id: string, newStatus: Booking["status"]) {
    try {
      await api.updateBookingStatus(id, newStatus);
      setBookings((prev) => prev.map((b) => (String(b.id) === id ? { ...b, status: newStatus } : b)));
      setActionError(false);
    } catch {
      setActionError(true);
    }
  }

  function handleReset() {
    setSearch(""); setRegion(""); setCenter(""); setStatus(""); setPage(1);
  }

  return (
    <>
      <Header title={t.bookings_title} subtitle={`${total} ${t.bookings_count}`} />
      <div className="p-6 space-y-4">
        {offline && <AlertBanner message={t.offline_banner} />}
        {actionError && <AlertBanner message={t.action_failed} />}
        <FilterBar
          search={search}
          onSearchChange={(v) => { setSearch(v); setPage(1); }}
          filters={[
            {
              key: "region",
              label: t.filter_wilaya,
              value: region,
              onChange: (v) => { setRegion(v); setPage(1); },
              options: REGIONS.map((r) => ({ value: r, label: translateRegionName(r, lang) })),
            },
            {
              key: "center",
              label: t.filter_center,
              value: center,
              onChange: (v) => { setCenter(v); setPage(1); },
              options: centerOptions,
            },
            {
              key: "status",
              label: t.filter_booking_status,
              value: status,
              onChange: (v) => { setStatus(v); setPage(1); },
              options: [
                { value: "pending", label: t.status_pending },
                { value: "confirmed", label: t.status_confirmed },
                { value: "cancelled", label: t.status_cancelled },
                { value: "done", label: t.status_done },
              ],
            },
          ]}
          onReset={handleReset}
        />

        <DataTable<Booking>
          columns={columns}
          data={bookings}
          total={total}
          page={page}
          pageSize={20}
          onPageChange={setPage}
          loading={loading}
          onRowClick={(row) => setSelected(row)}
          emptyMessage={t.no_bookings}
        />

        {selected && (
          <BookingDetailModal
            booking={selected}
            onClose={() => setSelected(null)}
            onStatusChange={handleStatusChange}
          />
        )}
      </div>
    </>
  );
}
