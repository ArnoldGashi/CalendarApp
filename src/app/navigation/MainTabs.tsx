import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CalendarScreen from '../../screens/calendar/CalendarScreen';
import EventEditorScreen from '../../screens/calendar/EventEditorScreen';
import ProfileScreen from '../../screens/profile/ProfileScreen';

export type CalendarStackParamList = {
  CalendarMain: undefined;
  EventEditor: {
    mode: 'create' | 'edit';
    eventId?: string;
    initialDay?: string;
  };
};

export type MainTabsParamList = {
  Calendar: CalendarStackParamList;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<MainTabsParamList>();
const CalendarStack = createNativeStackNavigator<CalendarStackParamList>();

function CalendarStackNavigator() {
  return (
    <CalendarStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <CalendarStack.Screen name="CalendarMain" component={CalendarScreen} />
      <CalendarStack.Screen name="EventEditor" component={EventEditorScreen} />
    </CalendarStack.Navigator>
  );
}

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#111111',
        tabBarInactiveTintColor: '#8E8E8E',
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#E6E6E6',
          backgroundColor: '#FFFFFF',
        },
      }}
    >
      <Tab.Screen
        name="Calendar"
        component={CalendarStackNavigator}
        options={{
          tabBarLabel: 'Calendar',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
}
