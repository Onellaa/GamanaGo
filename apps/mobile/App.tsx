import React, { useState } from "react";
import { SafeAreaView, View, Text, Button, FlatList, Platform } from "react-native";
import axios from "axios";

type Leg = { mode: "walk" | "bus" | "train" | "tuk"; from_name: string; to_name: string; duration_min: number; cost_lkr: number; };
type Itinerary = { id: string; total_duration_min: number; total_cost_lkr: number; legs: Leg[] };

export default function App() {
  const [items, setItems] = useState<Itinerary[]>([]);
  const [loading, setLoading] = useState(false);

  // iOS simulator → localhost; Android emulator → 10.0.2.2; real phone → your Mac's LAN IP
  // const API_URL = Platform.OS === "android" ? "http://10.0.2.2:8000" : "http://127.0.0.1:8000";
  const API_URL = "http://192.168.1.102:8000";

const client = axios.create({ baseURL: API_URL, timeout: 8000 });

  const fetchPlan = async () => {
  setLoading(true);
  try {
    const res = await client.post("/plan", {
      from_lat: 6.93, from_lng: 79.85, to_lat: 6.91, to_lng: 79.95, pref: "fastest",
    });
    setItems(res.data.itineraries ?? []);
  } catch (e: any) {
    console.log("Network error:", e?.message);
    alert(`Failed to reach API: ${e?.message}`);
  } finally {
    setLoading(false);
  }
};

  return (
    <SafeAreaView style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 12 }}>🚌 GamanaGo</Text>
      <Button title={loading ? "Planning..." : "Plan a Trip"} onPress={fetchPlan} />
      <FlatList
        style={{ marginTop: 16 }}
        data={items}
        keyExtractor={(it) => it.id}
        renderItem={({ item }) => (
          <View style={{ padding: 12, marginBottom: 12, borderWidth: 1, borderRadius: 8 }}>
            <Text style={{ fontWeight: "600" }}>
              Total: {item.total_duration_min} min • Rs {item.total_cost_lkr}
            </Text>
            {item.legs.map((l, i) => (
              <Text key={i}>
                • {l.mode.toUpperCase()} {l.from_name} → {l.to_name} ({l.duration_min} min)
              </Text>
            ))}
          </View>
        )}
        ListEmptyComponent={!loading ? <Text>No trips yet. Tap “Plan a Trip”.</Text> : null}
      />
    </SafeAreaView>
  );
}
