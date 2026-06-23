

import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Text, StyleSheet } from "react-native";

import HomeScreen           from "../screens/HomeScreen";
import FacilityDetailScreen from "../screens/FacilityDetailScreen";
import SearchScreen         from "../screens/SearchScreen";
import HistoryScreen        from "../screens/HistoryScreen";

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();


function HomeStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle:      { backgroundColor: "#007AFF" },
        headerTintColor:  "#FFF",
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "Recife Saúde" }}
      />
      <Stack.Screen
        name="FacilityDetail"
        component={FacilityDetailScreen}
        options={{ title: "Detalhes" }}
      />
    </Stack.Navigator>
  );
}


function SearchStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle:      { backgroundColor: "#007AFF" },
        headerTintColor:  "#FFF",
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Stack.Screen
        name="Search"
        component={SearchScreen}
        options={{ title: "Buscar" }}
      />
      <Stack.Screen
        name="FacilityDetail"
        component={FacilityDetailScreen}
        options={{ title: "Detalhes" }}
      />
    </Stack.Navigator>
  );
}


function TabIcon({ emoji, focused }) {
  return (
    <Text style={{ fontSize: focused ? 24 : 22, opacity: focused ? 1 : 0.6 }}>
      {emoji}
    </Text>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: "#FFF",
            borderTopColor: "#E5E5EA",
            height: 60,
            paddingBottom: 8,
          },
          tabBarActiveTintColor:   "#007AFF",
          tabBarInactiveTintColor: "#8E8E93",
          tabBarLabelStyle:        { fontSize: 11, fontWeight: "600" },
        }}
      >
        <Tab.Screen
          name="HomeTab"
          component={HomeStack}
          options={{
            tabBarLabel: "Início",
            tabBarIcon: ({ focused }) => <TabIcon emoji="🏥" focused={focused} />,
          }}
        />
        <Tab.Screen
          name="SearchTab"
          component={SearchStack}
          options={{
            tabBarLabel: "Buscar",
            tabBarIcon: ({ focused }) => <TabIcon emoji="🔍" focused={focused} />,
          }}
        />
        <Tab.Screen
          name="HistoryTab"
          component={HistoryScreen}
          options={{
            title: "Histórico",
            tabBarLabel: "Histórico",
            headerShown: true,
            headerStyle:      { backgroundColor: "#007AFF" },
            headerTintColor:  "#FFF",
            headerTitleStyle: { fontWeight: "700" },
            tabBarIcon: ({ focused }) => <TabIcon emoji="📋" focused={focused} />,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
