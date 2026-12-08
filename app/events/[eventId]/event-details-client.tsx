"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { EventStatusBadge } from "../../components/event-status-badge";
import { PublishEventDialog } from "./publish-event-dialog";
import { createAdminEventRoom, createAdminEventTrack, createAdminEventVenue, createAdminEventZone, deleteAdminEventRoom, deleteAdminEventTrack, deleteAdminEventVenue, deleteAdminEventZone, getAdminEventDetails, getAdminEventReadiness, getAdminEventRoom, getAdminEventRooms, getAdminEventTrack, getAdminEventTracks, getAdminEventVenue, getAdminEventVenues, getAdminEventVersions, getAdminEventZone, getAdminEventZones, updateAdminEventRoom, updateAdminEventTrack, updateAdminEventVenue, updateAdminEventZone, type AdminEvent, type AdminEventDetails, type AdminEventReadiness, type AdminEventStatus } from "../../services/events-service";
import "./event-details.css";

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function label(value: unknown, fallback = "—"): string {
  if (typeof value === "string" && value.trim()) return value;
  if (typeof value === "number") return String(value);
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const name = value as Record<string, unknown>;
    return label(name.en ?? name.name ?? name.label ?? name.title ?? name.key, fallback);
  }
  return fallback;
}

function formatDate(value: unknown): string {
  if (typeof value !== "string" && typeof value !== "number") return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function permissionName(value: unknown): string {
  const permission = record(value);
  return label(permission?.permission ?? permission?.code ?? permission?.name ?? value);
}

function arrayAt(source: Record<string, unknown>, keys: string[]): unknown[] {
  for (const key of keys) if (Array.isArray(source[key])) return source[key] as unknown[];
  return [];
}

function RoomEditForm({ eventId, roomId, room, venues, onCancel, onSaved }: { eventId: string; roomId: string; room: Record<string, unknown>; venues: unknown[]; onCancel: () => void; onSaved: (room: Record<string, unknown>) => void }) {
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const name = record(room.name);
  const venueId = room.venueId ?? record(room.venue)?.id;
  const zoneId = room.zoneId ?? record(room.zone)?.id;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const nameEn = String(data.get("nameEn") ?? "").trim();
    const nameAr = String(data.get("nameAr") ?? "").trim();
    if (!nameEn && !nameAr) { setFeedback("Enter the room name in English or Arabic."); return; }
    const walkingValue = String(data.get("walkingMinutesFromGate") ?? "").trim();
    let walkingMinutesFromGate: Record<string, number> | undefined;
    if (walkingValue) {
      try {
        const parsed: unknown = JSON.parse(walkingValue);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || Object.values(parsed).some((minutes) => typeof minutes !== "number" || !Number.isInteger(minutes) || minutes < 0 || minutes > 240)) throw new Error();
        walkingMinutesFromGate = parsed as Record<string, number>;
      } catch {
        setFeedback('Enter a JSON object with whole minutes from 0 to 240, for example {"GATE-A": 5}. Use {} to clear the map.');
        return;
      }
    }

    setSaving(true);
    setFeedback("");
    const capacityValue = String(data.get("capacity") ?? "");
    const result = await updateAdminEventRoom(eventId, roomId, {
      name: { en: nameEn || null, ar: nameAr || null },
      venueId: String(data.get("venueId") ?? ""),
      zoneId: String(data.get("zoneId") ?? "") || null,
      capacity: capacityValue ? Number(capacityValue) : null,
      floorLabel: String(data.get("floorLabel") ?? "") || null,
      ...(walkingMinutesFromGate ? { walkingMinutesFromGate } : {}),
      sortOrder: Number(data.get("sortOrder") ?? 0),
    });
    if (result.status === "updated") onSaved(result.room);
    else {
      const messages = {
        not_signed_in: "Sign in to edit this room.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.write.",
        validation_error: "Check the room details and try again.",
        not_configured: "Room editing is not configured.",
        service_unavailable: "Could not reach the rooms service.",
        error: "Could not update this room.",
      };
      setFeedback(messages[result.status]);
    }
    setSaving(false);
  }

  return <form className="event-details__room-edit-form" onSubmit={handleSubmit}>
    <label>English name<input name="nameEn" maxLength={120} defaultValue={typeof room.name === "string" ? room.name : label(name?.en, "")} /></label>
    <label>Arabic name<input name="nameAr" maxLength={120} defaultValue={label(name?.ar, "")} /></label>
    <label>Venue<select name="venueId" required defaultValue={typeof venueId === "string" ? venueId : ""}><option value="" disabled>Select a venue</option>{venues.map((item, index) => { const venue = record(item) ?? {}; const id = venue.id ?? venue._id; return typeof id === "string" ? <option key={id} value={id}>{label(venue.name ?? venue.title, `Venue ${index + 1}`)}</option> : null; })}</select></label>
    <label>Zone ID<input name="zoneId" maxLength={36} defaultValue={typeof zoneId === "string" ? zoneId : ""} pattern="[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}" title="Enter a valid UUID or leave blank" /></label>
    <div className="event-details__room-create-row"><label>Capacity<input name="capacity" type="number" min={1} max={1000000} defaultValue={typeof room.capacity === "number" ? room.capacity : ""} /></label><label>Floor<input name="floorLabel" maxLength={40} defaultValue={typeof room.floorLabel === "string" ? room.floorLabel : ""} /></label><label>Sort order<input name="sortOrder" type="number" min={0} defaultValue={typeof room.sortOrder === "number" ? room.sortOrder : 0} /></label></div>
    <label>Walking minutes from gates (JSON; blank keeps current, {} clears)<textarea name="walkingMinutesFromGate" defaultValue={room.walkingMinutesFromGate === undefined ? "" : JSON.stringify(room.walkingMinutesFromGate, null, 2)} /></label>
    {feedback && <p role="alert">{feedback}</p>}
    <div className="event-details__room-edit-actions"><button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button><button type="button" disabled={saving} onClick={onCancel}>Cancel</button></div>
  </form>;
}

function TrackEditForm({ eventId, trackId, track, onCancel, onSaved }: { eventId: string; trackId: string; track: Record<string, unknown>; onCancel: () => void; onSaved: (track: Record<string, unknown>) => void }) {
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const name = record(track.name);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const nameEn = String(data.get("trackEditNameEn") ?? "").trim();
    const nameAr = String(data.get("trackEditNameAr") ?? "").trim();
    if (!nameEn && !nameAr) { setFeedback("Enter the track name in English or Arabic."); return; }
    const color = String(data.get("trackEditColor") ?? "").trim();
    if (color && !/^#[0-9a-fA-F]{6}$/.test(color)) { setFeedback("Enter a color in #RRGGBB format."); return; }
    setSaving(true);
    setFeedback("");
    const result = await updateAdminEventTrack(eventId, trackId, {
      name: { en: nameEn || null, ar: nameAr || null },
      color: color || null,
      sortOrder: Number(data.get("trackEditSortOrder") ?? 0),
    });
    if (result.status === "updated") onSaved(result.track);
    else {
      const messages = {
        not_signed_in: "Sign in to edit a track.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.write.",
        validation_error: "Check the track details and try again.",
        not_configured: "Track editing is not configured.",
        service_unavailable: "Could not reach the tracks service.",
        error: "Could not update this track.",
      };
      setFeedback(messages[result.status]);
    }
    setSaving(false);
  }

  return <form className="event-details__room-edit-form" onSubmit={handleSubmit}>
    <label>English name<input name="trackEditNameEn" maxLength={120} defaultValue={typeof track.name === "string" ? track.name : label(name?.en, "")} /></label>
    <label>Arabic name<input name="trackEditNameAr" maxLength={120} defaultValue={label(name?.ar, "")} /></label>
    <label>Color<input name="trackEditColor" maxLength={7} pattern="#[0-9a-fA-F]{6}" title="Use #RRGGBB format or leave blank" defaultValue={typeof track.color === "string" ? track.color : ""} /></label>
    <label>Sort order<input name="trackEditSortOrder" type="number" min={0} required defaultValue={typeof track.sortOrder === "number" ? track.sortOrder : 0} /></label>
    {feedback && <p role="alert">{feedback}</p>}
    <div className="event-details__room-edit-actions"><button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button><button type="button" disabled={saving} onClick={onCancel}>Cancel</button></div>
  </form>;
}

function VenueEditForm({ eventId, venueId, venue, onCancel, onSaved }: { eventId: string; venueId: string; venue: Record<string, unknown>; onCancel: () => void; onSaved: (venue: Record<string, unknown>) => void }) {
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const name = record(venue.name);
  const address = record(venue.address);
  const accessibility = record(venue.accessibilityNotes);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const nameEn = String(data.get("venueEditNameEn") ?? "").trim();
    const nameAr = String(data.get("venueEditNameAr") ?? "").trim();
    if (!nameEn && !nameAr) { setFeedback("Enter the venue name in English or Arabic."); return; }
    let gates: Array<Record<string, unknown>>;
    try {
      const parsed: unknown = JSON.parse(String(data.get("venueEditGates") ?? "[]"));
      if (!Array.isArray(parsed) || parsed.length > 30) throw new Error();
      const codes = new Set<string>();
      gates = parsed.map((value) => {
        const gate = record(value);
        const code = typeof gate?.code === "string" ? gate.code.trim() : "";
        const gateName = record(gate?.name);
        if (!gate || !code || code.length > 20 || codes.has(code) || !gateName || (gateName.en != null && typeof gateName.en !== "string") || (gateName.ar != null && typeof gateName.ar !== "string") || (typeof gateName.en === "string" && gateName.en.length > 80) || (typeof gateName.ar === "string" && gateName.ar.length > 80) || (gate.floorLabel != null && (typeof gate.floorLabel !== "string" || gate.floorLabel.length > 40))) throw new Error();
        codes.add(code);
        return { code, name: { en: gateName.en ?? null, ar: gateName.ar ?? null }, floorLabel: gate.floorLabel ?? null };
      });
    } catch {
      setFeedback('Gates must be a JSON array (max 30), with unique codes and valid names. Use [] to clear all gates.');
      return;
    }
    const mapUrl = String(data.get("venueEditMapUrl") ?? "").trim();
    if (mapUrl && !/^https?:\/\//i.test(mapUrl)) { setFeedback("Map URL must be a valid http or https URL."); return; }

    setSaving(true);
    setFeedback("");
    const result = await updateAdminEventVenue(eventId, venueId, {
      name: { en: nameEn || null, ar: nameAr || null },
      gates,
      city: String(data.get("venueEditCity") ?? "").trim() || null,
      address: { en: String(data.get("venueEditAddressEn") ?? "").trim() || null, ar: String(data.get("venueEditAddressAr") ?? "").trim() || null },
      floors: Number(data.get("venueEditFloors") ?? 1),
      mapUrl: mapUrl || null,
      latitude: String(data.get("venueEditLatitude") ?? "").trim() || null,
      longitude: String(data.get("venueEditLongitude") ?? "").trim() || null,
      accessibilityNotes: { en: String(data.get("venueEditAccessibilityEn") ?? "").trim() || null, ar: String(data.get("venueEditAccessibilityAr") ?? "").trim() || null },
      sortOrder: Number(data.get("venueEditSortOrder") ?? 0),
      status: String(data.get("venueEditStatus") ?? "draft"),
    });
    if (result.status === "updated") onSaved(result.venue);
    else {
      const messages = {
        not_signed_in: "Sign in to edit this venue.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.write.",
        validation_error: "Check the venue details and try again.",
        not_configured: "Venue editing is not configured.",
        service_unavailable: "Could not reach the venues service.",
        error: "Could not update this venue.",
      };
      setFeedback(messages[result.status]);
    }
    setSaving(false);
  }

  return <form className="event-details__room-edit-form" onSubmit={handleSubmit}>
    <label>English name<input name="venueEditNameEn" maxLength={200} defaultValue={typeof venue.name === "string" ? venue.name : label(name?.en, "")} /></label>
    <label>Arabic name<input name="venueEditNameAr" maxLength={200} defaultValue={label(name?.ar, "")} /></label>
    <label>City<input name="venueEditCity" maxLength={100} defaultValue={typeof venue.city === "string" ? venue.city : ""} /></label>
    <label>Address in English<input name="venueEditAddressEn" maxLength={300} defaultValue={label(address?.en, "")} /></label>
    <label>Address in Arabic<input name="venueEditAddressAr" maxLength={300} defaultValue={label(address?.ar, "")} /></label>
    <div className="event-details__room-create-row"><label>Floors<input name="venueEditFloors" type="number" min={1} max={200} defaultValue={typeof venue.floors === "number" ? venue.floors : 1} required /></label><label>Sort order<input name="venueEditSortOrder" type="number" min={0} defaultValue={typeof venue.sortOrder === "number" ? venue.sortOrder : 0} /></label><label>Status<select name="venueEditStatus" defaultValue={venue.status === "published" ? "published" : "draft"}><option value="draft">Draft</option><option value="published">Published</option></select></label></div>
    <label>Map URL<input name="venueEditMapUrl" type="url" maxLength={500} defaultValue={typeof venue.mapUrl === "string" ? venue.mapUrl : ""} /></label>
    <div className="event-details__room-create-row"><label>Latitude<input name="venueEditLatitude" maxLength={32} defaultValue={typeof venue.latitude === "string" ? venue.latitude : ""} /></label><label>Longitude<input name="venueEditLongitude" maxLength={32} defaultValue={typeof venue.longitude === "string" ? venue.longitude : ""} /></label></div>
    <label>Accessibility notes in English<textarea name="venueEditAccessibilityEn" maxLength={1000} defaultValue={label(accessibility?.en, "")} /></label>
    <label>Accessibility notes in Arabic<textarea name="venueEditAccessibilityAr" maxLength={1000} defaultValue={label(accessibility?.ar, "")} /></label>
    <label>Entrance gates JSON (replaces all gates)<textarea name="venueEditGates" defaultValue={JSON.stringify(Array.isArray(venue.gates) ? venue.gates : [], null, 2)} /></label>
    <p className="event-details__room-edit-hint">Use [] to remove all entrance gates. Gate codes must be unique for this venue.</p>
    {feedback && <p role="alert">{feedback}</p>}
    <div className="event-details__room-edit-actions"><button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button><button type="button" disabled={saving} onClick={onCancel}>Cancel</button></div>
  </form>;
}

function ZoneEditForm({ eventId, zoneId, zone, onCancel, onSaved }: { eventId: string; zoneId: string; zone: Record<string, unknown>; onCancel: () => void; onSaved: (zone: Record<string, unknown>) => void }) {
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const name = record(zone.name);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const code = String(data.get("zoneEditCode") ?? "").trim();
    const nameEn = String(data.get("zoneEditNameEn") ?? "").trim();
    const nameAr = String(data.get("zoneEditNameAr") ?? "").trim();
    if (!nameEn && !nameAr) { setFeedback("Enter the zone name in English or Arabic."); return; }
    setSaving(true);
    setFeedback("");
    const result = await updateAdminEventZone(eventId, zoneId, {
      code,
      name: { en: nameEn || null, ar: nameAr || null },
      floor: String(data.get("zoneEditFloor") ?? "").trim() || null,
      sortOrder: Number(data.get("zoneEditSortOrder") ?? 0),
    });
    if (result.status === "updated") onSaved(result.zone);
    else {
      const messages = {
        not_signed_in: "Sign in to edit this zone.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.write.",
        validation_error: "Check the zone details and try again.",
        not_configured: "Zone editing is not configured.",
        service_unavailable: "Could not reach the zones service.",
        error: "Could not update this zone.",
      };
      setFeedback(messages[result.status]);
    }
    setSaving(false);
  }

  return <form className="event-details__room-edit-form" onSubmit={handleSubmit}>
    <label>Code<input name="zoneEditCode" minLength={1} maxLength={20} required defaultValue={typeof zone.code === "string" ? zone.code : ""} /></label>
    <label>English name<input name="zoneEditNameEn" maxLength={120} defaultValue={typeof zone.name === "string" ? zone.name : label(name?.en, "")} /></label>
    <label>Arabic name<input name="zoneEditNameAr" maxLength={120} defaultValue={label(name?.ar, "")} /></label>
    <label>Floor<input name="zoneEditFloor" maxLength={40} defaultValue={typeof zone.floor === "string" ? zone.floor : typeof zone.floorLabel === "string" ? zone.floorLabel : ""} /></label>
    <label>Sort order<input name="zoneEditSortOrder" type="number" min={0} required defaultValue={typeof zone.sortOrder === "number" ? zone.sortOrder : 0} /></label>
    {feedback && <p role="alert">{feedback}</p>}
    <div className="event-details__room-edit-actions"><button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button><button type="button" disabled={saving} onClick={onCancel}>Cancel</button></div>
  </form>;
}

function EventContents({ details, eventId, readiness, readinessLoading, readinessMessage, rooms, roomsLoading, roomsMessage, onRoomCreated, onRoomDeleted, onRoomUpdated, onStatusChanged }: { details: AdminEventDetails; eventId: string; readiness: AdminEventReadiness | null; readinessLoading: boolean; readinessMessage: string; rooms: unknown[]; roomsLoading: boolean; roomsMessage: string; onRoomCreated: (room: unknown) => void; onRoomDeleted: (roomId: string) => void; onRoomUpdated: (roomId: string, room: Record<string, unknown>) => void; onStatusChanged: (event: Record<string, unknown>, interests: unknown[], interestIds: string[], status: AdminEventStatus) => void }) {
  const [roomSubmitting, setRoomSubmitting] = useState(false);
  const [roomFeedback, setRoomFeedback] = useState("");
  const [deletingRoomId, setDeletingRoomId] = useState<string | null>(null);
  const [roomDeleteFeedback, setRoomDeleteFeedback] = useState("");
  const [roomDetailId, setRoomDetailId] = useState<string | null>(null);
  const [roomDetail, setRoomDetail] = useState<Record<string, unknown> | null>(null);
  const [roomDetailLoading, setRoomDetailLoading] = useState(false);
  const [roomDetailFeedback, setRoomDetailFeedback] = useState("");
  const [roomEditing, setRoomEditing] = useState(false);
  const [tracks, setTracks] = useState<unknown[]>([]);
  const [tracksLoading, setTracksLoading] = useState(true);
  const [tracksMessage, setTracksMessage] = useState("");
  const [trackSubmitting, setTrackSubmitting] = useState(false);
  const [trackFeedback, setTrackFeedback] = useState("");
  const [deletingTrackId, setDeletingTrackId] = useState<string | null>(null);
  const [trackDeleteFeedback, setTrackDeleteFeedback] = useState("");
  const [trackDetailId, setTrackDetailId] = useState<string | null>(null);
  const [trackDetail, setTrackDetail] = useState<Record<string, unknown> | null>(null);
  const [trackDetailLoading, setTrackDetailLoading] = useState(false);
  const [trackDetailFeedback, setTrackDetailFeedback] = useState("");
  const [trackEditing, setTrackEditing] = useState(false);
  const [venues, setVenues] = useState<unknown[]>([]);
  const [venuesLoading, setVenuesLoading] = useState(true);
  const [venuesMessage, setVenuesMessage] = useState("");
  const [venueSubmitting, setVenueSubmitting] = useState(false);
  const [venueFeedback, setVenueFeedback] = useState("");
  const [deletingVenueId, setDeletingVenueId] = useState<string | null>(null);
  const [venueDeleteFeedback, setVenueDeleteFeedback] = useState("");
  const [venueDetailId, setVenueDetailId] = useState<string | null>(null);
  const [venueDetail, setVenueDetail] = useState<Record<string, unknown> | null>(null);
  const [venueDetailLoading, setVenueDetailLoading] = useState(false);
  const [venueDetailFeedback, setVenueDetailFeedback] = useState("");
  const [venueEditing, setVenueEditing] = useState(false);
  const [versions, setVersions] = useState<unknown[]>([]);
  const [versionsLoading, setVersionsLoading] = useState(true);
  const [versionsMessage, setVersionsMessage] = useState("");
  const [zones, setZones] = useState<unknown[]>([]);
  const [zonesLoading, setZonesLoading] = useState(true);
  const [zonesMessage, setZonesMessage] = useState("");
  const [zoneSubmitting, setZoneSubmitting] = useState(false);
  const [zoneFeedback, setZoneFeedback] = useState("");
  const [deletingZoneId, setDeletingZoneId] = useState<string | null>(null);
  const [zoneDeleteFeedback, setZoneDeleteFeedback] = useState("");
  const [zoneDetailId, setZoneDetailId] = useState<string | null>(null);
  const [zoneDetail, setZoneDetail] = useState<Record<string, unknown> | null>(null);
  const [zoneDetailLoading, setZoneDetailLoading] = useState(false);
  const [zoneDetailFeedback, setZoneDetailFeedback] = useState("");
  const [zoneEditing, setZoneEditing] = useState(false);
  const event: AdminEvent = details.event;
  const eventName = label(event.name ?? event.title ?? event.eventName);
  const statusValue = String(event.status ?? "draft").toLowerCase();
  const knownStatuses = ["draft", "published", "open", "closed", "archived"] as const;
  const status = knownStatuses.includes(statusValue as (typeof knownStatuses)[number]) ? statusValue as (typeof knownStatuses)[number] : "draft";
  const location = record(event.location);
  const organization = record(event.organization);
  const canEdit = details.permissions.map(permissionName).some((permission) => ["events.write", "events.update", "event.write", "event.update"].includes(permission));
  const canCreateRoom = details.permissions.map(permissionName).includes("content.write");
  const canReadContent = details.permissions.map(permissionName).includes("content.read");
  const canWriteContent = details.permissions.map(permissionName).includes("content.write");
  const canChangeStatus = details.permissions.map(permissionName).includes("events.status");
  const canReadEvents = details.permissions.map(permissionName).includes("events.read");
  const venueList = venuesLoading ? details.venues : venues;
  useEffect(() => {
    let active = true;
    if (!canReadContent) {
      setTracks([]);
      setTracksMessage("Your event role does not include content.read.");
      setTracksLoading(false);
      return () => { active = false; };
    }
    setTracksLoading(true);
    setTracksMessage("");
    getAdminEventTracks(eventId).then((result) => {
      if (!active) return;
      if (result.status === "loaded") setTracks(result.tracks);
      else {
        const messages = {
          not_signed_in: "Sign in to view tracks.",
          session_expired: "Your session has expired. Sign in again.",
          no_event_role: "You do not have a role on this event.",
          forbidden: "Your event role does not include content.read.",
          not_configured: "Tracks are not configured.",
          service_unavailable: "Could not reach the tracks service.",
          error: "Could not load tracks.",
        };
        setTracksMessage(messages[result.status]);
      }
      setTracksLoading(false);
    }).catch(() => {
      if (active) { setTracksMessage("Could not load tracks."); setTracksLoading(false); }
    });
    return () => { active = false; };
  }, [eventId, canReadContent]);
  useEffect(() => {
    let active = true;
    if (!canReadContent) {
      setVenues([]);
      setVenuesMessage("Your event role does not include content.read.");
      setVenuesLoading(false);
      return () => { active = false; };
    }
    setVenuesLoading(true);
    setVenuesMessage("");
    getAdminEventVenues(eventId).then((result) => {
      if (!active) return;
      if (result.status === "loaded") setVenues(result.venues);
      else {
        const messages = {
          not_signed_in: "Sign in to view venues.",
          session_expired: "Your session has expired. Sign in again.",
          no_event_role: "You do not have a role on this event.",
          forbidden: "Your event role does not include content.read.",
          not_configured: "Venues are not configured.",
          service_unavailable: "Could not reach the venues service.",
          error: "Could not load venues.",
        };
        setVenuesMessage(messages[result.status]);
      }
      setVenuesLoading(false);
    }).catch(() => {
      if (active) { setVenuesMessage("Could not load venues."); setVenuesLoading(false); }
    });
    return () => { active = false; };
  }, [eventId, canReadContent]);

  useEffect(() => {
    let active = true;
    if (!canReadEvents) {
      setVersions([]);
      setVersionsMessage("Your event role does not include events.read.");
      setVersionsLoading(false);
      return () => { active = false; };
    }
    setVersionsLoading(true);
    setVersionsMessage("");
    getAdminEventVersions(eventId).then((result) => {
      if (!active) return;
      if (result.status === "loaded") setVersions(result.versions);
      else {
        const messages = {
          not_signed_in: "Sign in to view version history.",
          session_expired: "Your session has expired. Sign in again.",
          no_event_role: "You do not have a role on this event.",
          forbidden: "Your event role does not include events.read.",
          not_configured: "Version history is not configured.",
          service_unavailable: "Could not reach the version history service.",
          error: "Could not load version history.",
        };
        setVersionsMessage(messages[result.status]);
      }
      setVersionsLoading(false);
    }).catch(() => {
      if (active) { setVersionsMessage("Could not load version history."); setVersionsLoading(false); }
    });
    return () => { active = false; };
  }, [eventId, canReadEvents]);

  useEffect(() => {
    let active = true;
    if (!canReadContent) {
      setZones([]);
      setZonesMessage("Your event role does not include content.read.");
      setZonesLoading(false);
      return () => { active = false; };
    }
    setZonesLoading(true);
    setZonesMessage("");
    getAdminEventZones(eventId).then((result) => {
      if (!active) return;
      if (result.status === "loaded") setZones(result.zones);
      else {
        const messages = {
          not_signed_in: "Sign in to view zones.",
          session_expired: "Your session has expired. Sign in again.",
          no_event_role: "You do not have a role on this event.",
          forbidden: "Your event role does not include content.read.",
          not_configured: "Zones are not configured.",
          service_unavailable: "Could not reach the zones service.",
          error: "Could not load zones.",
        };
        setZonesMessage(messages[result.status]);
      }
      setZonesLoading(false);
    }).catch(() => {
      if (active) { setZonesMessage("Could not load zones."); setZonesLoading(false); }
    });
    return () => { active = false; };
  }, [eventId, canReadContent]);

  async function handleCreateTrack(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const nameEn = String(data.get("trackNameEn") ?? "").trim();
    const nameAr = String(data.get("trackNameAr") ?? "").trim();
    if (!nameEn && !nameAr) { setTrackFeedback("Enter the track name in English or Arabic."); return; }
    const color = String(data.get("trackColor") ?? "").trim();
    if (color && !/^#[0-9a-fA-F]{6}$/.test(color)) { setTrackFeedback("Enter a color in #RRGGBB format."); return; }
    setTrackSubmitting(true);
    setTrackFeedback("");
    const result = await createAdminEventTrack(eventId, {
      name: { en: nameEn || null, ar: nameAr || null },
      color: color || null,
      sortOrder: Number(data.get("trackSortOrder") ?? 0),
    });
    if (result.status === "created") {
      setTracks((current) => [...current, result.track]);
      setTrackFeedback("Track created.");
      form.reset();
    } else {
      const messages = {
        not_signed_in: "Sign in to create a track.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.write.",
        validation_error: "Check the track details and try again.",
        not_configured: "Track creation is not configured.",
        service_unavailable: "Could not reach the tracks service.",
        error: "Could not create this track.",
      };
      setTrackFeedback(messages[result.status]);
    }
    setTrackSubmitting(false);
  }

  async function handleCreateVenue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const nameEn = String(data.get("venueNameEn") ?? "").trim();
    const nameAr = String(data.get("venueNameAr") ?? "").trim();
    if (!nameEn && !nameAr) { setVenueFeedback("Enter the venue name in English or Arabic."); return; }
    const gatesText = String(data.get("gates") ?? "").trim();
    let gates: Array<Record<string, unknown>> | undefined;
    if (gatesText) {
      try {
        const parsed: unknown = JSON.parse(gatesText);
        if (!Array.isArray(parsed) || parsed.length > 30) throw new Error();
        const codes = new Set<string>();
        gates = parsed.map((value) => {
          const gate = record(value);
          const code = typeof gate?.code === "string" ? gate.code.trim() : "";
          const gateName = record(gate?.name);
          if (!gate || !code || code.length > 20 || codes.has(code) || !gateName || (gateName.en != null && typeof gateName.en !== "string") || (gateName.ar != null && typeof gateName.ar !== "string") || (typeof gateName.en === "string" && gateName.en.length > 80) || (typeof gateName.ar === "string" && gateName.ar.length > 80) || (gate.floorLabel != null && (typeof gate.floorLabel !== "string" || gate.floorLabel.length > 40))) throw new Error();
          codes.add(code);
          return { code, name: { en: gateName.en ?? null, ar: gateName.ar ?? null }, floorLabel: gate.floorLabel ?? null };
        });
      } catch {
        setVenueFeedback('Gates must be a JSON array (max 30), with unique codes and bilingual names.');
        return;
      }
    }

    setVenueSubmitting(true);
    setVenueFeedback("");
    const result = await createAdminEventVenue(eventId, {
      name: { en: nameEn || null, ar: nameAr || null },
      city: String(data.get("venueCity") ?? "").trim() || null,
      address: { en: String(data.get("addressEn") ?? "").trim() || null, ar: String(data.get("addressAr") ?? "").trim() || null },
      floors: Number(data.get("floors") ?? 1),
      mapUrl: String(data.get("mapUrl") ?? "").trim() || null,
      latitude: String(data.get("latitude") ?? "").trim() || null,
      longitude: String(data.get("longitude") ?? "").trim() || null,
      accessibilityNotes: { en: String(data.get("accessibilityEn") ?? "").trim() || null, ar: String(data.get("accessibilityAr") ?? "").trim() || null },
      sortOrder: Number(data.get("venueSortOrder") ?? 0),
      status: String(data.get("venueStatus") ?? "draft"),
      ...(gates ? { gates } : {}),
    });
    if (result.status === "created") {
      setVenues((current) => [...current, result.venue]);
      setVenueFeedback("Venue created.");
      form.reset();
    } else {
      const messages = {
        not_signed_in: "Sign in to create a venue.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.write.",
        validation_error: "Check the venue details and try again.",
        not_configured: "Venue creation is not configured.",
        service_unavailable: "Could not reach the venues service.",
        error: "Could not create this venue.",
      };
      setVenueFeedback(messages[result.status]);
    }
    setVenueSubmitting(false);
  }

  async function handleCreateZone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const nameEn = String(data.get("zoneNameEn") ?? "").trim();
    const nameAr = String(data.get("zoneNameAr") ?? "").trim();
    if (!nameEn && !nameAr) { setZoneFeedback("Enter the zone name in English or Arabic."); return; }
    setZoneSubmitting(true);
    setZoneFeedback("");
    const result = await createAdminEventZone(eventId, {
      code: String(data.get("zoneCode") ?? "").trim(),
      name: { en: nameEn || null, ar: nameAr || null },
      floor: String(data.get("zoneFloor") ?? "").trim() || null,
      sortOrder: Number(data.get("zoneSortOrder") ?? 0),
      venueId: String(data.get("zoneVenueId") ?? ""),
    });
    if (result.status === "created") {
      setZones((current) => [...current, result.zone]);
      setZoneFeedback("Zone created.");
      form.reset();
    } else {
      const messages = {
        not_signed_in: "Sign in to create a zone.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.write.",
        validation_error: "Check the zone details and try again.",
        not_configured: "Zone creation is not configured.",
        service_unavailable: "Could not reach the zones service.",
        error: "Could not create this zone.",
      };
      setZoneFeedback(messages[result.status]);
    }
    setZoneSubmitting(false);
  }

  async function handleDeleteZone(zoneId: string, zoneName: string) {
    if (!window.confirm(`Delete “${zoneName}”?`)) return;
    setDeletingZoneId(zoneId);
    setZoneDeleteFeedback("");
    const result = await deleteAdminEventZone(eventId, zoneId);
    if (result.status === "removed") {
      setZones((current) => current.filter((item) => {
        const zone = record(item);
        return zone?.id !== zoneId && zone?._id !== zoneId;
      }));
      if (zoneDetailId === zoneId) { setZoneDetailId(null); setZoneDetail(null); }
    }
    else {
      const messages = {
        not_signed_in: "Sign in to delete a zone.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.write.",
        not_configured: "Zone deletion is not configured.",
        service_unavailable: "Could not reach the zones service.",
        error: "Could not delete this zone.",
      };
      setZoneDeleteFeedback(messages[result.status]);
    }
    setDeletingZoneId(null);
  }

  async function handleViewZone(zoneId: string) {
    if (zoneDetailId === zoneId && zoneDetail) {
      setZoneEditing(false);
      setZoneDetailId(null);
      setZoneDetail(null);
      setZoneDetailFeedback("");
      return;
    }
    setZoneDetailId(zoneId);
    setZoneEditing(false);
    setZoneDetail(null);
    setZoneDetailLoading(true);
    setZoneDetailFeedback("");
    const result = await getAdminEventZone(eventId, zoneId);
    if (result.status === "loaded") setZoneDetail(result.zone);
    else {
      const messages = {
        not_signed_in: "Sign in to view zone details.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.read.",
        not_configured: "Zone details are not configured.",
        service_unavailable: "Could not reach the zones service.",
        error: "Could not load this zone.",
      };
      setZoneDetailFeedback(messages[result.status]);
    }
    setZoneDetailLoading(false);
  }

  async function handleDeleteVenue(venueId: string, venueName: string) {
    if (!window.confirm(`Delete “${venueName}”?`)) return;
    setDeletingVenueId(venueId);
    setVenueDeleteFeedback("");
    const result = await deleteAdminEventVenue(eventId, venueId);
    if (result.status === "removed") {
      setVenues((current) => current.filter((item) => {
        const venue = record(item);
        return venue?.id !== venueId && venue?._id !== venueId;
      }));
      if (venueDetailId === venueId) { setVenueEditing(false); setVenueDetailId(null); setVenueDetail(null); }
    }
    else {
      const messages = {
        not_signed_in: "Sign in to delete a venue.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.write.",
        not_configured: "Venue deletion is not configured.",
        service_unavailable: "Could not reach the venues service.",
        error: "Could not delete this venue.",
      };
      setVenueDeleteFeedback(messages[result.status]);
    }
    setDeletingVenueId(null);
  }

  async function handleViewVenue(venueId: string) {
    if (venueDetailId === venueId && (venueDetail || venueDetailFeedback)) {
      setVenueEditing(false);
      setVenueDetailId(null);
      setVenueDetail(null);
      setVenueDetailFeedback("");
      return;
    }
    setVenueDetailId(venueId);
    setVenueEditing(false);
    setVenueDetail(null);
    setVenueDetailLoading(true);
    setVenueDetailFeedback("");
    const result = await getAdminEventVenue(eventId, venueId);
    if (result.status === "loaded") setVenueDetail(result.venue);
    else {
      const messages = {
        not_signed_in: "Sign in to view venue details.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.read.",
        not_configured: "Venue details are not configured.",
        service_unavailable: "Could not reach the venues service.",
        error: "Could not load this venue.",
      };
      setVenueDetailFeedback(messages[result.status]);
    }
    setVenueDetailLoading(false);
  }

  async function handleDeleteTrack(trackId: string, trackName: string) {
    if (!window.confirm(`Delete “${trackName}”?`)) return;
    setDeletingTrackId(trackId);
    setTrackDeleteFeedback("");
    const result = await deleteAdminEventTrack(eventId, trackId);
    if (result.status === "removed") {
      setTracks((current) => current.filter((item) => {
        const track = record(item);
        return track?.id !== trackId && track?._id !== trackId;
      }));
      if (trackDetailId === trackId) { setTrackDetailId(null); setTrackDetail(null); }
    }
    else {
      const messages = {
        not_signed_in: "Sign in to delete a track.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.write.",
        not_configured: "Track deletion is not configured.",
        service_unavailable: "Could not reach the tracks service.",
        error: "Could not delete this track.",
      };
      setTrackDeleteFeedback(messages[result.status]);
    }
    setDeletingTrackId(null);
  }

  async function handleViewTrack(trackId: string) {
    if (trackDetailId === trackId && (trackDetail || trackDetailFeedback)) {
      setTrackEditing(false);
      setTrackDetailId(null);
      setTrackDetail(null);
      setTrackDetailFeedback("");
      return;
    }
    setTrackDetailId(trackId);
    setTrackEditing(false);
    setTrackDetail(null);
    setTrackDetailLoading(true);
    setTrackDetailFeedback("");
    const result = await getAdminEventTrack(eventId, trackId);
    if (result.status === "loaded") setTrackDetail(result.track);
    else {
      const messages = {
        not_signed_in: "Sign in to view track details.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.read.",
        not_configured: "Track details are not configured.",
        service_unavailable: "Could not reach the tracks service.",
        error: "Could not load this track.",
      };
      setTrackDetailFeedback(messages[result.status]);
    }
    setTrackDetailLoading(false);
  }
  const information: Array<[string, string]> = [
    ["Event type", label(event.type)],
    ["Organization", label(organization?.name ?? event.organizationName)],
    ["Starts", formatDate(event.startsAt ?? event.startDate)],
    ["Ends", formatDate(event.endsAt ?? event.endDate)],
    ["Time zone", label(event.timezone ?? event.timeZone)],
    ["City", label(event.city ?? location?.city)],
    ["Country", label(event.country ?? location?.country)],
    ["Venue summary", label(event.venueSummary)],
    ["Default language", label(event.defaultLanguage)],
    ["Currency", label(event.currency)],
  ];

  async function handleCreateRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const nameEn = String(data.get("nameEn") ?? "").trim();
    const nameAr = String(data.get("nameAr") ?? "").trim();
    if (!nameEn && !nameAr) {
      setRoomFeedback("Enter the room name in English or Arabic.");
      return;
    }
    const venueId = String(data.get("venueId") ?? "");
    const capacityValue = String(data.get("capacity") ?? "");
    const sortOrderValue = String(data.get("sortOrder") ?? "0");
    const walkingValue = String(data.get("walkingMinutesFromGate") ?? "").trim();
    let walkingMinutesFromGate: Record<string, number> | undefined;
    if (walkingValue) {
      try {
        const parsed: unknown = JSON.parse(walkingValue);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || Object.values(parsed).some((minutes) => typeof minutes !== "number" || !Number.isInteger(minutes) || minutes < 0)) throw new Error();
        walkingMinutesFromGate = parsed as Record<string, number>;
      } catch {
        setRoomFeedback('Walking minutes must be a JSON object, for example {"GATE-A": 5}.');
        return;
      }
    }

    setRoomSubmitting(true);
    setRoomFeedback("");
    const result = await createAdminEventRoom(eventId, {
      name: { en: nameEn || null, ar: nameAr || null },
      venueId,
      ...(String(data.get("zoneId") ?? "").trim() ? { zoneId: String(data.get("zoneId")).trim() } : {}),
      ...(capacityValue ? { capacity: Number(capacityValue) } : {}),
      ...(String(data.get("floorLabel") ?? "").trim() ? { floorLabel: String(data.get("floorLabel")).trim() } : {}),
      ...(walkingMinutesFromGate ? { walkingMinutesFromGate } : {}),
      sortOrder: Number(sortOrderValue || 0),
    });
    if (result.status === "created") {
      onRoomCreated(result.room);
      setRoomFeedback("Room created.");
      form.reset();
    } else {
      const messages = {
        not_signed_in: "Sign in to create a room.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.write.",
        validation_error: "Check the room details and try again.",
        not_configured: "Room creation is not configured.",
        service_unavailable: "Could not reach the rooms service.",
        error: "Could not create this room.",
      };
      setRoomFeedback(messages[result.status]);
    }
    setRoomSubmitting(false);
  }

  async function handleDeleteRoom(roomId: string, roomName: string) {
    if (!window.confirm(`Delete “${roomName}”?`)) return;
    setDeletingRoomId(roomId);
    setRoomDeleteFeedback("");
    const result = await deleteAdminEventRoom(eventId, roomId);
    if (result.status === "removed") {
      onRoomDeleted(roomId);
      if (roomDetailId === roomId) { setRoomDetailId(null); setRoomDetail(null); }
    }
    else {
      const messages = {
        not_signed_in: "Sign in to delete a room.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.write.",
        not_configured: "Room deletion is not configured.",
        service_unavailable: "Could not reach the rooms service.",
        error: "Could not delete this room.",
      };
      setRoomDeleteFeedback(messages[result.status]);
    }
    setDeletingRoomId(null);
  }

  async function handleViewRoom(roomId: string) {
    if (roomDetailId === roomId && roomDetail) {
      setRoomEditing(false);
      setRoomDetailId(null);
      setRoomDetail(null);
      setRoomDetailFeedback("");
      return;
    }
    setRoomDetailId(roomId);
    setRoomEditing(false);
    setRoomDetail(null);
    setRoomDetailLoading(true);
    setRoomDetailFeedback("");
    const result = await getAdminEventRoom(eventId, roomId);
    if (result.status === "loaded") setRoomDetail(result.room);
    else {
      const messages = {
        not_signed_in: "Sign in to view room details.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include content.read.",
        not_configured: "Room details are not configured.",
        service_unavailable: "Could not reach the rooms service.",
        error: "Could not load this room.",
      };
      setRoomDetailFeedback(messages[result.status]);
    }
    setRoomDetailLoading(false);
  }

  return <main className="event-details">
    <header className="event-details__header">
      <p className="event-details__breadcrumb"><Link href="/events">Events</Link><span>/</span>{eventName}</p>
      <div className="event-details__title-row">
        <div><h1>{eventName}</h1><div className="event-details__meta"><EventStatusBadge status={status}/><span>{formatDate(event.startsAt ?? event.startDate)}{event.endsAt || event.endDate ? ` – ${formatDate(event.endsAt ?? event.endDate)}` : ""}</span><span>{label(event.city ?? location?.city)}{event.country ? `, ${label(event.country)}` : ""}</span></div></div>
        {canChangeStatus && <PublishEventDialog eventId={eventId} eventName={eventName} currentStatus={status} onStatusChanged={onStatusChanged}/>}
        {canEdit && <Link className="event-details__edit" href={`/events/${encodeURIComponent(eventId)}/edit`}>Edit event</Link>}
      </div>
    </header>

    <div className="event-details__grid">
      <div className="event-details__main-column">
        <section className="event-details__card">
          <header><div><h2>Event information</h2><p>Details returned for this event</p></div></header>
          <dl className="event-details__information">{information.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
          {label(event.shortDescription ?? record(event.description)?.en, "") && <p className="event-details__description">{label(event.shortDescription ?? record(event.description)?.en, "")}</p>}
          {details.interests.length > 0 && <div className="event-details__interests"><strong>Interests</strong>{details.interests.map((item, index) => {
            const interest = record(item);
            const name = label(interest?.name ?? interest?.key, `Interest ${index + 1}`);
            return <span key={String(interest?.id ?? index)}>{typeof interest?.icon === "string" && interest.icon.length < 8 ? <i>{interest.icon}</i> : null}{name}</span>;
          })}</div>}
          {!details.interests.length && details.interestIds.length > 0 && <div className="event-details__interests"><strong>Interest IDs</strong>{details.interestIds.map((id) => <span key={id}>{id}</span>)}</div>}
        </section>

        <section className="event-details__card">
          <header><div><h2>Venues, floors &amp; zones</h2><p>{venuesLoading ? "Loading venues…" : `${venues.length} venue${venues.length === 1 ? "" : "s"}`}</p></div></header>
          {canWriteContent && <details className="event-details__room-create"><summary>Create a venue</summary><form onSubmit={handleCreateVenue}>
            <label>English name<input name="venueNameEn" maxLength={200} /></label>
            <label>Arabic name<input name="venueNameAr" maxLength={200} /></label>
            <label>City<input name="venueCity" maxLength={100} /></label>
            <label>Address in English<input name="addressEn" maxLength={300} /></label>
            <label>Address in Arabic<input name="addressAr" maxLength={300} /></label>
            <div className="event-details__room-create-row"><label>Floors<input name="floors" type="number" min={1} max={200} defaultValue={1} required /></label><label>Sort order<input name="venueSortOrder" type="number" min={0} defaultValue={0} /></label><label>Status<select name="venueStatus" defaultValue="draft"><option value="draft">Draft</option><option value="published">Published</option></select></label></div>
            <label>Map URL<input name="mapUrl" type="url" maxLength={500} /></label>
            <div className="event-details__room-create-row"><label>Latitude<input name="latitude" maxLength={32} /></label><label>Longitude<input name="longitude" maxLength={32} /></label></div>
            <label>Accessibility notes in English<textarea name="accessibilityEn" maxLength={1000} /></label>
            <label>Accessibility notes in Arabic<textarea name="accessibilityAr" maxLength={1000} /></label>
            <label>Entrance gates (JSON, max 30)<textarea name="gates" placeholder={'[{"code":"GATE-A","name":{"en":"Main gate","ar":"البوابة الرئيسية"},"floorLabel":"Ground"}]'} /></label>
            <button type="submit" disabled={venueSubmitting}>{venueSubmitting ? "Creating…" : "Create venue"}</button>
            {venueFeedback && <p role="status">{venueFeedback}</p>}
          </form></details>}
          {venueDeleteFeedback && <p className="event-details__empty" role="alert">{venueDeleteFeedback}</p>}
          {venuesLoading ? <p className="event-details__empty" role="status">Loading venues…</p> : venuesMessage ? <p className="event-details__empty" role="alert">{venuesMessage}</p> : venues.length ? <div className="event-details__venues">{venues.map((item, index) => {
            const venue = record(item) ?? {};
            const counts = record(venue.counts) ?? record(venue._count);
            const zones = arrayAt(venue, ["zones"]);
            const rooms = arrayAt(venue, ["rooms"]);
            const zoneCount = venue.zoneCount ?? venue.zonesCount ?? counts?.zones ?? zones.length;
            const roomCount = venue.roomCount ?? venue.roomsCount ?? counts?.rooms ?? rooms.length;
            const venueId = venue.id ?? venue._id;
            const venueName = label(venue.name ?? venue.title, `Venue ${index + 1}`);
            return <article key={String(venueId ?? index)}><div><h3>{venueName}</h3><p>{label(venue.city ?? record(venue.location)?.city ?? event.city, "")}</p></div><span>{String(zoneCount)} zones</span><span>{String(roomCount)} rooms</span>{canReadContent && typeof venueId === "string" && <button className="event-details__room-view" type="button" disabled={venueDetailLoading} aria-expanded={venueDetailId === venueId} onClick={() => handleViewVenue(venueId)}>{venueDetailId === venueId ? "Hide" : "Details"}</button>}{canWriteContent && typeof venueId === "string" && <button className="event-details__room-delete" type="button" disabled={deletingVenueId !== null} onClick={() => handleDeleteVenue(venueId, venueName)}>{deletingVenueId === venueId ? "Deleting…" : "Delete"}</button>}</article>;
          })}</div> : <p className="event-details__empty">No venues are attached to this event.</p>}
          {venueDetailId && <div className="event-details__room-detail" aria-live="polite">
            {venueDetailLoading ? <p role="status">Loading venue details…</p> : venueDetailFeedback ? <p role="alert">{venueDetailFeedback}</p> : venueDetail && (venueEditing && canWriteContent ? <VenueEditForm eventId={eventId} venueId={venueDetailId ?? ""} venue={venueDetail} onCancel={() => setVenueEditing(false)} onSaved={(updatedVenue) => { const mergedVenue = { ...venueDetail, ...updatedVenue, id: venueDetail.id ?? venueDetail._id ?? venueDetailId }; setVenueDetail(mergedVenue); setVenues((current) => current.map((item) => { const existing = record(item); return existing?.id === venueDetailId || existing?._id === venueDetailId ? mergedVenue : item; })); setVenueEditing(false); }}/> : <>
              <div className="event-details__room-detail-heading"><h3>{label(venueDetail.name, "Venue details")}</h3>{canWriteContent && <button type="button" onClick={() => setVenueEditing(true)}>Edit</button>}</div>
              <dl>{[["City", venueDetail.city], ["Address", venueDetail.address], ["Floors", venueDetail.floors], ["Status", venueDetail.status], ["Map URL", venueDetail.mapUrl], ["Latitude", venueDetail.latitude], ["Longitude", venueDetail.longitude], ["Sort order", venueDetail.sortOrder], ["Accessibility notes", venueDetail.accessibilityNotes]].filter(([, value]) => value !== undefined && value !== null).map(([key, value]) => <div key={String(key)}><dt>{String(key)}</dt><dd>{label(value)}</dd></div>)}</dl>
              {Array.isArray(venueDetail.gates) && <div><strong>Entrance gates ({venueDetail.gates.length})</strong><ul className="event-details__venue-gates">{venueDetail.gates.map((value, gateIndex) => { const gate = record(value) ?? {}; return <li key={String(gate.code ?? gateIndex)}><strong>{String(gate.code ?? `Gate ${gateIndex + 1}`)}</strong><span>{label(gate.name)}</span>{typeof gate.floorLabel === "string" && <small>{gate.floorLabel}</small>}</li>; })}</ul></div>}
            </>)}
          </div>}
        </section>

        <section className="event-details__card">
          <header><div><h2>Zones</h2><p>{zonesLoading ? "Loading zones…" : `${zones.length} zone${zones.length === 1 ? "" : "s"}`}</p></div></header>
          {canWriteContent && <details className="event-details__room-create"><summary>Create a zone</summary><form onSubmit={handleCreateZone}>
            <label>Code<input name="zoneCode" minLength={1} maxLength={20} required /></label>
            <label>English name<input name="zoneNameEn" maxLength={120} /></label>
            <label>Arabic name<input name="zoneNameAr" maxLength={120} /></label>
            <label>Venue<select name="zoneVenueId" required defaultValue=""><option value="" disabled>Select a venue</option>{venueList.map((item, index) => { const venue = record(item) ?? {}; const venueId = venue.id ?? venue._id; return typeof venueId === "string" ? <option key={venueId} value={venueId}>{label(venue.name ?? venue.title, `Venue ${index + 1}`)}</option> : null; })}</select></label>
            <div className="event-details__room-create-row"><label>Floor<input name="zoneFloor" maxLength={40} /></label><label>Sort order<input name="zoneSortOrder" type="number" min={0} defaultValue={0} /></label></div>
            <button type="submit" disabled={zoneSubmitting || venuesLoading || !venueList.some((item) => { const venue = record(item); return typeof (venue?.id ?? venue?._id) === "string"; })}>{zoneSubmitting ? "Creating…" : "Create zone"}</button>
            {zoneFeedback && <p role="status">{zoneFeedback}</p>}
          </form></details>}
          {zoneDeleteFeedback && <p className="event-details__empty" role="alert">{zoneDeleteFeedback}</p>}
          {zonesLoading ? <p className="event-details__empty" role="status">Loading zones…</p> : zonesMessage ? <p className="event-details__empty" role="alert">{zonesMessage}</p> : zones.length ? <ul className="event-details__zones">{zones.map((item, index) => {
            const zone = record(item) ?? {};
            const venue = record(zone.venue);
            const zoneId = zone.id ?? zone._id;
            const zoneName = label(zone.name ?? zone.title, `Zone ${index + 1}`);
            const floor = zone.floor ?? zone.floorLabel;
            return <li key={String(zoneId ?? index)}><div><strong>{zoneName}</strong><small>{label(venue?.name ?? zone.venueName, "Venue not specified")}</small></div>{typeof floor === "string" && <span>{floor}</span>}{canReadContent && typeof zoneId === "string" && <button className="event-details__room-view" type="button" disabled={zoneDetailLoading} aria-expanded={zoneDetailId === zoneId} onClick={() => handleViewZone(zoneId)}>{zoneDetailId === zoneId ? "Hide" : "Details"}</button>}{canWriteContent && typeof zoneId === "string" && <button className="event-details__room-delete" type="button" disabled={deletingZoneId !== null} onClick={() => handleDeleteZone(zoneId, zoneName)}>{deletingZoneId === zoneId ? "Deleting…" : "Delete"}</button>}</li>;
          })}</ul> : <p className="event-details__empty">No zones are available for this event.</p>}
          {zoneDetailId && <div className="event-details__room-detail" aria-live="polite">
            {zoneDetailLoading ? <p role="status">Loading zone details…</p> : zoneDetailFeedback ? <p role="alert">{zoneDetailFeedback}</p> : zoneDetail && (zoneEditing && canWriteContent ? <ZoneEditForm eventId={eventId} zoneId={zoneDetailId ?? ""} zone={zoneDetail} onCancel={() => setZoneEditing(false)} onSaved={(updatedZone) => { const mergedZone = { ...zoneDetail, ...updatedZone, id: zoneDetail.id ?? zoneDetail._id ?? zoneDetailId }; setZoneDetail(mergedZone); setZones((current) => current.map((item) => { const existing = record(item); return existing?.id === zoneDetailId || existing?._id === zoneDetailId ? mergedZone : item; })); setZoneEditing(false); }}/> : <>
              <div className="event-details__room-detail-heading"><h3>{label(zoneDetail.name, "Zone details")}</h3>{canWriteContent && <button type="button" onClick={() => setZoneEditing(true)}>Edit</button>}</div>
              <dl>{[["Code", zoneDetail.code], ["Floor", zoneDetail.floor ?? zoneDetail.floorLabel], ["Venue", zoneDetail.venue ?? zoneDetail.venueName], ["Sort order", zoneDetail.sortOrder]].filter(([, value]) => value !== undefined && value !== null).map(([key, value]) => <div key={String(key)}><dt>{String(key)}</dt><dd>{label(value)}</dd></div>)}</dl>
            </>)}
          </div>}
        </section>

        <section className="event-details__card">
          <header><div><h2>Tracks</h2><p>{tracksLoading ? "Loading tracks…" : tracks.length === 1 ? "1 track" : `${tracks.length} tracks`}</p></div></header>
          {canWriteContent && <details className="event-details__room-create"><summary>Create a track</summary><form onSubmit={handleCreateTrack}>
            <label>English name<input name="trackNameEn" maxLength={120} /></label>
            <label>Arabic name<input name="trackNameAr" maxLength={120} /></label>
            <div className="event-details__room-create-row"><label>Color<input name="trackColor" type="text" maxLength={7} pattern="#[0-9a-fA-F]{6}" placeholder="#3366CC" title="Use #RRGGBB format" /></label><label>Sort order<input name="trackSortOrder" type="number" min={0} defaultValue={0} /></label></div>
            <button type="submit" disabled={tracksLoading || trackSubmitting}>{trackSubmitting ? "Creating…" : "Create track"}</button>
            {trackFeedback && <p role="status">{trackFeedback}</p>}
          </form></details>}
          {trackDeleteFeedback && <p className="event-details__empty" role="alert">{trackDeleteFeedback}</p>}
          {tracksLoading ? <p className="event-details__empty" role="status">Loading tracks…</p> : tracksMessage ? <p className="event-details__empty" role="alert">{tracksMessage}</p> : tracks.length ? <ul className="event-details__tracks">{tracks.map((item, index) => {
            const track = record(item) ?? {};
            const description = label(track.description ?? track.summary, "");
            const color = typeof track.color === "string" && /^#[0-9a-fA-F]{6}$/.test(track.color) ? track.color : null;
            const trackId = track.id ?? track._id;
            const trackName = label(track.name ?? track.title ?? track.label ?? track.key, `Track ${index + 1}`);
            return <li key={String(trackId ?? track.key ?? index)}><div className="event-details__track-name">{color && <i aria-hidden="true" style={{ backgroundColor: color }}/>}<span><strong>{trackName}</strong>{description && <small>{description}</small>}</span></div>{track.sortOrder !== undefined && <span>#{String(track.sortOrder)}</span>}{canReadContent && typeof trackId === "string" && <button className="event-details__room-view" type="button" disabled={trackDetailLoading} aria-expanded={trackDetailId === trackId} onClick={() => handleViewTrack(trackId)}>{trackDetailId === trackId ? "Hide" : "Details"}</button>}{canWriteContent && typeof trackId === "string" && <button className="event-details__room-delete" type="button" disabled={deletingTrackId !== null} onClick={() => handleDeleteTrack(trackId, trackName)}>{deletingTrackId === trackId ? "Deleting…" : "Delete"}</button>}</li>;
          })}</ul> : <p className="event-details__empty">No tracks are available for this event.</p>}
          {trackDetailId && <div className="event-details__room-detail" aria-live="polite">
            {trackDetailLoading ? <p role="status">Loading track details…</p> : trackDetailFeedback ? <p role="alert">{trackDetailFeedback}</p> : trackDetail && (trackEditing && canWriteContent ? <TrackEditForm eventId={eventId} trackId={trackDetailId ?? ""} track={trackDetail} onCancel={() => setTrackEditing(false)} onSaved={(updatedTrack) => { const mergedTrack = { ...trackDetail, ...updatedTrack, id: trackDetail.id ?? trackDetail._id ?? trackDetailId }; setTrackDetail(mergedTrack); setTracks((current) => current.map((item) => { const existing = record(item); return existing?.id === trackDetailId || existing?._id === trackDetailId ? mergedTrack : item; })); setTrackEditing(false); }}/> : <>
              <div className="event-details__room-detail-heading"><h3>{label(trackDetail.name, "Track details")}</h3>{canWriteContent && <button type="button" onClick={() => setTrackEditing(true)}>Edit</button>}</div>
              <dl>{[["Color", trackDetail.color], ["Sort order", trackDetail.sortOrder], ["Description", trackDetail.description ?? trackDetail.summary]].filter(([, value]) => value !== undefined && value !== null).map(([key, value]) => <div key={String(key)}><dt>{String(key)}</dt><dd>{label(value)}</dd></div>)}</dl>
            </>)}
          </div>}
        </section>

        <section className="event-details__card">
          <header><div><h2>Rooms</h2><p>{roomsLoading ? "Loading rooms…" : rooms.length === 1 ? "1 room" : `${rooms.length} rooms`}</p></div></header>
          {canCreateRoom && <details className="event-details__room-create"><summary>Create a room</summary><form onSubmit={handleCreateRoom}>
            <label>English name<input name="nameEn" maxLength={120} /></label>
            <label>Arabic name<input name="nameAr" maxLength={120} /></label>
            <label>Venue<select name="venueId" required defaultValue=""><option value="" disabled>Select a venue</option>{venueList.map((item, index) => { const venue = record(item) ?? {}; const venueId = venue.id ?? venue._id; return typeof venueId === "string" ? <option key={venueId} value={venueId}>{label(venue.name ?? venue.title, `Venue ${index + 1}`)}</option> : null; })}</select></label>
            <label>Zone ID (optional)<input name="zoneId" maxLength={36} pattern="[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}" title="Enter a valid UUID" /></label>
            <div className="event-details__room-create-row"><label>Capacity<input name="capacity" type="number" min={1} max={1000000} /></label><label>Floor<input name="floorLabel" maxLength={40} /></label><label>Sort order<input name="sortOrder" type="number" min={0} defaultValue={0} /></label></div>
            <label>Walking minutes from gates (JSON, optional)<textarea name="walkingMinutesFromGate" placeholder={'{"GATE-A": 5}'} /></label>
            <button type="submit" disabled={roomSubmitting || venuesLoading || !venueList.some((item) => { const venue = record(item); return typeof (venue?.id ?? venue?._id) === "string"; })}>{roomSubmitting ? "Creating…" : "Create room"}</button>
            {roomFeedback && <p role="status">{roomFeedback}</p>}
          </form></details>}
          {roomDeleteFeedback && <p className="event-details__empty" role="alert">{roomDeleteFeedback}</p>}
          {roomsLoading ? <p className="event-details__empty" role="status">Loading rooms…</p> : roomsMessage ? <p className="event-details__empty" role="alert">{roomsMessage}</p> : rooms.length ? <ul className="event-details__room-list">{rooms.map((item, index) => {
            const room = record(item) ?? {};
            const zone = record(room.zone);
            const venue = record(room.venue);
            const roomName = label(room.name ?? room.title ?? room.label, `Room ${index + 1}`);
            const location = [label(venue?.name ?? room.venueName, ""), label(zone?.name ?? room.zoneName, "")].filter(Boolean).join(" · ");
            const capacity = room.capacity ?? room.maxCapacity;
            const roomId = room.id ?? room._id;
            return <li key={String(roomId ?? index)}><div><strong>{roomName}</strong>{location && <small>{location}</small>}</div>{capacity !== undefined && capacity !== null && <span>{String(capacity)} capacity</span>}{canReadContent && typeof roomId === "string" && <button className="event-details__room-view" type="button" disabled={roomDetailLoading} aria-expanded={roomDetailId === roomId} onClick={() => handleViewRoom(roomId)}>{roomDetailId === roomId ? "Hide" : "Details"}</button>}{canCreateRoom && typeof roomId === "string" && <button className="event-details__room-delete" type="button" disabled={deletingRoomId !== null} onClick={() => handleDeleteRoom(roomId, roomName)}>{deletingRoomId === roomId ? "Deleting…" : "Delete"}</button>}</li>;
          })}</ul> : <p className="event-details__empty">No rooms are available for this event.</p>}
          {roomDetailId && <div className="event-details__room-detail" aria-live="polite">
            {roomDetailLoading ? <p role="status">Loading room details…</p> : roomDetailFeedback ? <p role="alert">{roomDetailFeedback}</p> : roomDetail && (roomEditing && canCreateRoom ? <RoomEditForm eventId={eventId} roomId={roomDetailId ?? ""} room={roomDetail} venues={venueList} onCancel={() => setRoomEditing(false)} onSaved={(updatedRoom) => { const mergedRoom = { ...roomDetail, ...updatedRoom, id: roomDetail.id ?? roomDetail._id ?? roomDetailId }; setRoomDetail(mergedRoom); onRoomUpdated(roomDetailId ?? "", mergedRoom); setRoomEditing(false); }}/> : <>
              <div className="event-details__room-detail-heading"><h3>{label(roomDetail.name, "Room details")}</h3>{canCreateRoom && <button type="button" onClick={() => setRoomEditing(true)}>Edit</button>}</div>
              <dl>{[["Venue", roomDetail.venue ?? roomDetail.venueName], ["Zone", roomDetail.zone ?? roomDetail.zoneName], ["Floor", roomDetail.floorLabel], ["Capacity", roomDetail.capacity], ["Sort order", roomDetail.sortOrder]].filter(([, value]) => value !== undefined && value !== null).map(([key, value]) => <div key={String(key)}><dt>{String(key)}</dt><dd>{label(value)}</dd></div>)}</dl>
              {roomDetail.walkingMinutesFromGate !== undefined && <div><strong>Walking minutes from gates</strong><pre>{JSON.stringify(roomDetail.walkingMinutesFromGate, null, 2)}</pre></div>}
            </>)}
          </div>}
        </section>
      </div>

      <aside className="event-details__side-column">
        <section className="event-details__card">
          <header><div><h2>Publish readiness</h2><p>{readinessLoading ? "Loading checks…" : readiness ? `${readiness.passed} of ${readiness.total} checks passed` : readinessMessage}</p></div></header>
          {readinessLoading ? <p className="event-details__empty" role="status">Loading readiness checks…</p> : readiness ? <>
            <div className="event-details__readiness-summary"><strong className={readiness.ready ? "is-ready" : "is-blocked"}>{readiness.ready ? "Ready to publish" : "Not ready to publish"}</strong><span>{readiness.passed} / {readiness.total} passed</span><span>{typeof readiness.blocking === "number" ? readiness.blocking : Array.isArray(readiness.blocking) ? readiness.blocking.length : 0} blocking</span><span>{typeof readiness.warnings === "number" ? readiness.warnings : Array.isArray(readiness.warnings) ? readiness.warnings.length : 0} warnings</span></div>
            {readiness.checks.length ? <ul className="event-details__readiness">{readiness.checks.map((check, index) => {
              const severity = String(check.severity ?? "").toLowerCase();
              const state = check.ok === true ? "ready" : severity === "warning" ? "warning" : "attention";
              const checkKey = String(check.key ?? `check-${index + 1}`);
              const checkLabel = checkKey.replaceAll(/[_-]+/g, " ").replace(/^./, (first) => first.toUpperCase());
              return <li key={checkKey + index} className={`is-${state}`}><i aria-hidden="true">{state === "ready" ? "✓" : state === "warning" ? "!" : "×"}</i><span><b>{checkLabel}</b><small>{label(check.message, "No detail provided")}</small></span></li>;
            })}</ul> : <p className="event-details__empty">No readiness checks were returned.</p>}
          </> : <p className="event-details__empty" role="alert">{readinessMessage || "Readiness data is not available."}</p>}
        </section>

        <section className="event-details__card">
          <header><div><h2>Version history</h2><p>{versionsLoading ? "Loading versions…" : `Latest ${Math.min(5, versions.length)} changes`}</p></div></header>
          {versionsLoading ? <p className="event-details__empty" role="status">Loading version history…</p> : versionsMessage ? <p className="event-details__empty" role="alert">{versionsMessage}</p> : versions.length ? <ul className="event-details__versions">{versions.slice(0, 5).map((item, index) => {
            const version = record(item) ?? {};
            return <li key={String(version.id ?? version.version ?? index)}><b>{label(version.version ?? version.versionNumber ?? version.number, `v${index + 1}`)}</b><span>Edited by {label(version.editedBy, "Unknown editor")}</span><time>{formatDate(version.createdAt)}</time><small>State: {label(version.state, "Updated")}{version.note ? ` · ${label(version.note)}` : ""}</small>{version.publishedBy != null && <small>Published by {label(version.publishedBy)}</small>}</li>;
          })}</ul> : <p className="event-details__empty">No version history is available.</p>}
        </section>
      </aside>
    </div>
  </main>;
}

export default function EventDetailsClient({ eventId }: { eventId: string }) {
  const [details, setDetails] = useState<AdminEventDetails | null>(null);
  const [readiness, setReadiness] = useState<AdminEventReadiness | null>(null);
  const [readinessMessage, setReadinessMessage] = useState("");
  const [readinessLoading, setReadinessLoading] = useState(true);
  const [rooms, setRooms] = useState<unknown[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [roomsMessage, setRoomsMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setReadiness(null);
    setReadinessMessage("");
    setReadinessLoading(true);
    setRooms([]);
    setRoomsMessage("");
    setRoomsLoading(true);
    getAdminEventReadiness(eventId).then((result) => {
      if (!active) return;
      if (result.status === "loaded") setReadiness(result.readiness);
      else {
        const messages = {
          not_signed_in: "Sign in to view readiness checks.",
          session_expired: "Your session has expired. Sign in again.",
          no_event_role: "You do not have a role on this event.",
          forbidden: "Your event role does not include events.read.",
          not_configured: "Readiness checks are not configured.",
          service_unavailable: "Could not reach the readiness service.",
          error: "Could not load readiness checks.",
        };
        setReadinessMessage(messages[result.status]);
      }
      setReadinessLoading(false);
    }).catch(() => {
      if (active) { setReadinessMessage("Could not load readiness checks."); setReadinessLoading(false); }
    });
    getAdminEventRooms(eventId).then((result) => {
      if (!active) return;
      if (result.status === "loaded") setRooms(result.rooms);
      else {
        const messages = {
          not_signed_in: "Sign in to view rooms.",
          session_expired: "Your session has expired. Sign in again.",
          no_event_role: "You do not have a role on this event.",
          forbidden: "Your event role does not include content.read.",
          not_configured: "Rooms are not configured.",
          service_unavailable: "Could not reach the rooms service.",
          error: "Could not load rooms.",
        };
        setRoomsMessage(messages[result.status]);
      }
      setRoomsLoading(false);
    }).catch(() => {
      if (active) { setRoomsMessage("Could not load rooms."); setRoomsLoading(false); }
    });
    getAdminEventDetails(eventId).then((result) => {
      if (!active) return;
      if (result.status === "loaded") setDetails(result.details);
      else {
        const messages = {
          not_signed_in: "Sign in to view this event.",
          session_expired: "Your session has expired. Sign in again, then retry.",
          no_event_role: "This event was not found or you do not have a role on it.",
          forbidden: "Your event role does not include events.read.",
          not_configured: "Event details are not configured. Set API_BASE_URL and try again.",
          service_unavailable: "We couldn’t connect to the events service. Please try again shortly.",
          error: "We couldn’t load this event. Please try again.",
        };
        setDetails(null);
        setError(messages[result.status]);
      }
      setLoading(false);
    }).catch(() => {
      if (!active) return;
      setError("We couldn’t load this event. Please try again.");
      setLoading(false);
    });
    return () => { active = false; };
  }, [eventId]);

  if (loading) return <div className="event-details__feedback" role="status">Loading event details…</div>;
  if (error) return <div className="event-details__feedback" role="alert">{error}{(error.includes("Sign in") || error.includes("session has expired")) && <> <Link href="/login">Go to sign in</Link></>}</div>;
  return details ? <EventContents details={details} eventId={eventId} readiness={readiness} readinessLoading={readinessLoading} readinessMessage={readinessMessage} rooms={rooms} roomsLoading={roomsLoading} roomsMessage={roomsMessage} onRoomCreated={(room) => setRooms((current) => [room, ...current])} onRoomDeleted={(roomId) => setRooms((current) => current.filter((item) => { const room = record(item); return room?.id !== roomId && room?._id !== roomId; }))} onRoomUpdated={(roomId, updatedRoom) => setRooms((current) => current.map((item) => { const room = record(item); return room?.id === roomId || room?._id === roomId ? updatedRoom : item; }))} onStatusChanged={(updatedEvent, interests, interestIds, nextStatus) => setDetails((current) => current ? { ...current, event: { ...current.event, ...updatedEvent, status: nextStatus }, interests, interestIds } : current)}/> : null;
}
