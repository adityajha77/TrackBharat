import { router } from "expo-router";
import { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { brand, Button, Card, DoneNotDone, Field, P, ripple, Screen, Section, Tricolour, useColors } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { openLink } from "@/lib/open-link";
import { useLoad } from "@/lib/use-load";

const CATEGORY: Record<string, string> = {
  ROADS_INFRASTRUCTURE: "Roads & infrastructure", HEALTH: "Health", EDUCATION: "Education", EMPLOYMENT: "Jobs", WATER: "Water",
  ELECTRICITY: "Electricity", AGRICULTURE: "Agriculture", HOUSING: "Housing", SAFETY: "Safety", ENVIRONMENT: "Environment",
  LOCAL_DEVELOPMENT: "Local development", OTHER: "Other",
};

/**
 * HOME. One clear first action (find your representatives by PIN code), then a
 * live taste of every tab: this week's top causes, the latest headlines and the
 * biggest parties' promised-vs-done. Each section ends in "See all".
 */
export default function Home() {
  const c = useColors();
  const { user } = useAuth();
  const causes = useLoad(() => api.causes(), [user?.id]);
  const news = useLoad(() => api.headlines(), []);
  const parties = useLoad(() => api.parties(), []);
  const refreshing = causes.loading || news.loading || parties.loading;
  const reloadAll = () => {
    causes.reload();
    news.reload();
    parties.reload();
  };

  const topCauses = [...(causes.data?.causes ?? [])].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.up - b.down - (a.up - a.down)).slice(0, 3);
  const bigParties = [...(parties.data?.parties ?? [])].sort((a, b) => b.seatsLokSabha - a.seatsLokSabha).slice(0, 2);

  return (
    <Screen onRefresh={reloadAll} refreshing={refreshing && !!causes.data}>
      {/* Brand bar: logo top-left, as people expect (Jakob's Law). */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Image source={require("../../../assets/images/splash-icon.png")} style={{ width: 34, height: 34 }} />
        <Text style={{ color: c.text, fontSize: 20, fontWeight: "900", flex: 1 }}>
          Track<Text style={{ color: brand.saffron }}>Bharat</Text>
        </Text>
        <Pressable onPress={() => router.push(user ? "/account" : "/login")} hitSlop={10} style={{ borderWidth: 2, borderColor: c.border, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 }}>
          <Text style={{ color: c.text, fontWeight: "800", fontSize: 13 }}>{user ? `Hi, ${user.name.split(" ")[0]}` : "Log in"}</Text>
        </Pressable>
      </View>
      <Tricolour />

      {/* Hero + the one primary action, distinct and easy to reach (Von Restorff, Fitts). */}
      <View style={{ gap: 6 }}>
        <Text style={{ color: c.text, fontSize: 32, fontWeight: "900", lineHeight: 36 }}>
          Vote with facts,{"\n"}
          <Text style={{ color: brand.green }}>not faces.</Text>
        </Text>
        <P muted>See what your MP and MLA promised, what they did, and what India is asking for this week.</P>
      </View>
      <PinSearch />

      {/* Three things you can do: chunked, not a wall of text (Miller, Hick). */}
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Tile emoji="🗳️" label="Vote on causes" onPress={() => router.push("/causes")} color={brand.saffron} />
        <Tile emoji="📰" label="Read the news" onPress={() => router.push("/news")} color="#FFFFFF" />
        <Tile emoji="📋" label="Party promises" onPress={() => router.push("/parties")} color={brand.green} light />
      </View>

      <Section title="India's causes this week" action="Vote" onAction={() => router.push("/causes")} />
      {causes.loading && !causes.data ? (
        <Skeleton rows={3} />
      ) : topCauses.length === 0 ? (
        <Card>
          <P muted>{causes.error ? "Couldn't load causes. Pull down to try again." : "New causes are picked every Monday."}</P>
        </Card>
      ) : (
        topCauses.map((cause, i) => {
          const total = cause.up + cause.down;
          const pct = total ? Math.round((cause.up / total) * 100) : 0;
          return (
            <Card key={cause.id} onPress={() => router.push("/causes")}>
              <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
                <Text style={{ color: brand.saffron, fontSize: 22, fontWeight: "900", width: 26 }}>{i + 1}</Text>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ color: c.text, fontWeight: "900", fontSize: 16 }}>{cause.title ?? CATEGORY[cause.category]}</Text>
                  <P muted style={{ fontSize: 13 }}>
                    {cause.issueCount} reports · {cause.stateCount} states · {total} votes
                  </P>
                </View>
              </View>
              {/* Progress bar: how many say "affects me". */}
              <View style={{ height: 8, borderRadius: 4, backgroundColor: c.bg, borderWidth: 1, borderColor: c.border, overflow: "hidden" }}>
                <View style={{ width: `${pct}%`, height: "100%", backgroundColor: brand.green }} />
              </View>
            </Card>
          );
        })
      )}

      <Section title="Latest headlines" action="All news" onAction={() => router.push("/news")} />
      {news.loading && !news.data ? (
        <Skeleton rows={3} />
      ) : (
        <Card style={{ gap: 0, padding: 0 }}>
          {(news.data?.items ?? []).slice(0, 4).map((h, i) => (
            <Pressable key={h.id} onPress={() => openLink(h.url)} android_ripple={ripple} style={{ padding: 14, gap: 4, borderTopWidth: i ? 1 : 0, borderColor: c.muted }}>
              <Text style={{ color: c.text, fontWeight: "700", fontSize: 15 }} numberOfLines={3}>
                {h.headline}
              </Text>
              <Text style={{ color: c.muted, fontSize: 12, fontWeight: "600" }}>
                {h.sourceName}
                {h.state ? ` · ${h.state}` : ""}
                {h.sourcePublishedAt ? ` · ${ago(h.sourcePublishedAt)}` : ""}
              </Text>
            </Pressable>
          ))}
          {news.data && news.data.items.length === 0 && <P muted style={{ padding: 14 }}>No headlines yet.</P>}
          {news.error && <P muted style={{ padding: 14 }}>Couldn&apos;t load headlines. Pull down to try again.</P>}
        </Card>
      )}

      <Section title="Promised vs done" action="All parties" onAction={() => router.push("/parties")} />
      {parties.loading && !parties.data ? (
        <Skeleton rows={2} />
      ) : (
        bigParties.map((p) => (
          <Card key={p.slug} onPress={() => router.push(`/party/${p.slug}`)}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: p.color, borderWidth: 1.5, borderColor: c.border }} />
              <Text style={{ color: c.text, fontWeight: "900", fontSize: 16, flex: 1 }}>{p.shortName ?? p.name}</Text>
              <P muted style={{ fontSize: 13 }}>{p.seatsLokSabha} MPs</P>
            </View>
            <DoneNotDone byStatus={p.byStatus} total={p.promises} />
          </Card>
        ))
      )}

      {/* A strong, memorable ending (Peak-End Rule). */}
      <Card style={{ backgroundColor: "#111", marginTop: 10 }}>
        <Tricolour height={4} />
        <Text style={{ color: "#F6F2E8", fontSize: 18, fontWeight: "800", lineHeight: 25 }}>
          &ldquo;We are not from any party or any religion. Our only motto is transparency.&rdquo;
        </Text>
        <Text style={{ color: "#A7A9B0", fontWeight: "700" }}>Non-partisan · Every fact has a source</Text>
      </Card>
    </Screen>
  );
}

/** PIN search. Accepts spaces or dashes and keeps only the digits (Postel's Law). */
function PinSearch() {
  const [pin, setPin] = useState("");
  const valid = /^[1-9]\d{5}$/.test(pin);
  const go = () => valid && router.push(`/area/${pin}`);
  return (
    <Card style={{ borderColor: brand.saffron, borderWidth: 3 }}>
      <Field
        label="📍 Who represents your area?"
        value={pin}
        onChangeText={(t) => setPin(t.replace(/\D/g, "").slice(0, 6))}
        keyboardType="number-pad"
        placeholder="Enter your 6-digit PIN code"
        maxLength={7}
        returnKeyType="search"
        onSubmitEditing={go}
      />
      {pin.length === 6 && !valid && <P style={{ color: brand.danger }}>An Indian PIN code cannot start with 0.</P>}
      <Button title={valid ? "Show my MP and MLA" : `Find my representatives${pin.length ? ` (${6 - pin.length} more digits)` : ""}`} disabled={!valid} onPress={go} />
    </Card>
  );
}

function Tile({ emoji, label, onPress, color, light = false }: { emoji: string; label: string; onPress: () => void; color: string; light?: boolean }) {
  return (
    <Card onPress={onPress} style={{ flex: 1, backgroundColor: color, alignItems: "flex-start", minHeight: 96, justifyContent: "space-between" }}>
      <Text style={{ fontSize: 26 }}>{emoji}</Text>
      <Text style={{ color: light ? "#fff" : "#111", fontWeight: "900", fontSize: 14 }}>{label}</Text>
    </Card>
  );
}

/** Grey placeholder cards while loading: feels faster than a spinner (Doherty Threshold). */
function Skeleton({ rows }: { rows: number }) {
  const c = useColors();
  return (
    <>
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} style={{ height: 64, borderRadius: 8, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, opacity: 0.5 }} />
      ))}
    </>
  );
}

function ago(iso: string) {
  const h = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 3_600_000));
  return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
}
