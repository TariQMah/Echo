// src/components/app-tabs.web.tsx
import {
  TabList,
  TabListProps,
  Tabs,
  TabSlot,
  TabTrigger,
  TabTriggerSlotProps,
} from 'expo-router/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          {/* Web Tab 1: Discover Screen pointing to root '/' */}
          <TabTrigger name="index" href="/" asChild>
            <TabButton>Discover</TabButton>
          </TabTrigger>

          {/* Web Tab 2: Chat Screen pointing to '/chat' */}
          <TabTrigger name="chat" href="/chat" asChild>
            <TabButton>Chat</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  return (
    <Pressable {...props} style={({ pressed }) => pressed && styles.pressed}>
      <View style={[styles.tabButtonView, isFocused ? styles.tabButtonActive : styles.tabButtonInactive]}>
        <Text style={[styles.tabButtonText, isFocused ? styles.tabButtonTextActive : styles.tabButtonTextInactive]}>
          {children}
        </Text>
      </View>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  return (
    <View {...props} style={styles.tabListContainer}>
      <View style={styles.innerContainer}>
        {/* App Title / Brand Text */}
        <Text style={styles.brandText}>Echo</Text>

        {/* Renders the TabTriggers defined above */}
        {props.children}
      </View>
    </View>
  );
}

// StyleSheet for web tab layout
const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    width: '100%',
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    bottom: 0,
  },
  innerContainer: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    flexGrow: 1,
    gap: 8,
    maxWidth: 800,
    backgroundColor: '#15161E',
    borderWidth: 1,
    borderColor: '#262837',
  },
  brandText: {
    marginRight: 'auto',
    fontSize: 16,
    fontWeight: '700',
    color: '#C084FC',
  },
  pressed: {
    opacity: 0.7,
  },
  tabButtonView: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  tabButtonActive: {
    backgroundColor: '#262837',
  },
  tabButtonInactive: {
    backgroundColor: 'transparent',
  },
  tabButtonText: {
    fontSize: 13,
  },
  tabButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  tabButtonTextInactive: {
    color: '#8A8D9F',
  },
});
