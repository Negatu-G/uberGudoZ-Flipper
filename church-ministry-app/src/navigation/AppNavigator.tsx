import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, Platform } from 'react-native';

import { useAuth } from '../context/AuthContext';
import { Colors, Fonts } from '../theme';

import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import HomeScreen from '../screens/home/HomeScreen';
import MinistriesScreen from '../screens/ministries/MinistriesScreen';
import MinistryDetailScreen from '../screens/ministries/MinistryDetailScreen';
import EventsScreen from '../screens/events/EventsScreen';
import PrayerScreen from '../screens/prayer/PrayerScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';

const AuthStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const MinistriesStack = createNativeStackNavigator();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </AuthStack.Navigator>
  );
}

function MinistriesNavigator() {
  return (
    <MinistriesStack.Navigator screenOptions={{ headerShown: false }}>
      <MinistriesStack.Screen name="MinistriesList" component={MinistriesScreen} />
      <MinistriesStack.Screen name="MinistryDetail" component={MinistryDetailScreen} />
    </MinistriesStack.Navigator>
  );
}

type TabIconProps = { emoji: string; focused: boolean; color: string };

function TabIcon({ emoji, focused, color }: TabIconProps) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: focused ? 24 : 20, opacity: focused ? 1 : 0.6 }}>{emoji}</Text>
    </View>
  );
}

function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 20 : 8,
          height: Platform.OS === 'ios' ? 84 : 64,
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textLight,
        tabBarLabelStyle: { fontSize: Fonts.sizes.xs, fontWeight: '600', marginTop: 2 },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ focused, color }) => <TabIcon emoji="🏠" focused={focused} color={color} />, tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="Ministries"
        component={MinistriesNavigator}
        options={{ tabBarIcon: ({ focused, color }) => <TabIcon emoji="⛪" focused={focused} color={color} />, tabBarLabel: 'Ministries' }}
      />
      <Tab.Screen
        name="Events"
        component={EventsScreen}
        options={{ tabBarIcon: ({ focused, color }) => <TabIcon emoji="📅" focused={focused} color={color} />, tabBarLabel: 'Events' }}
      />
      <Tab.Screen
        name="Prayer"
        component={PrayerScreen}
        options={{ tabBarIcon: ({ focused, color }) => <TabIcon emoji="🙏" focused={focused} color={color} />, tabBarLabel: 'Prayer' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: ({ focused, color }) => <TabIcon emoji="👤" focused={focused} color={color} />, tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { isAuthenticated } = useAuth();

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
