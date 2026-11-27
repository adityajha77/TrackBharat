import { NativeTabs } from "expo-router/native-tabs";
import { brand, ripple, useColors } from "@/components/ui";

/**
 * The five main tabs. Short, familiar names (Jakob's Law); the most used ones
 * first and last (Serial Position). Our saffron replaces Android's default blue.
 */
export default function TabsLayout() {
  const c = useColors();
  return (
    <NativeTabs
      backgroundColor={c.surface}
      tintColor={c.text}
      indicatorColor={brand.saffron}
      rippleColor={ripple.color}
      iconColor={{ default: c.muted, selected: c.text }}
      labelStyle={{ default: { color: c.muted }, selected: { color: c.text, fontWeight: "800" } }}
      labelVisibilityMode="labeled"
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="causes">
        <NativeTabs.Trigger.Label>Vote</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="checkmark.seal.fill" md="how_to_vote" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="news">
        <NativeTabs.Trigger.Label>News</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="newspaper.fill" md="newspaper" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="parties">
        <NativeTabs.Trigger.Label>Parties</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="building.columns.fill" md="account_balance" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="account">
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="person.crop.circle.fill" md="person" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
