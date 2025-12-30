
import React, { useState, useEffect, useRef } from 'react';
import { AppProvider, useAppContext } from './contexts/AppContext';
import AdminDashboard from './components/AdminDashboard';
import BookingFlow from './components/BookingFlow';
import Header from './components/Header';
import BookingLinkModal from './components/BookingLinkModal';
import AdminLogin from './components/admin/AdminLogin';
import AdminRegister from './components/admin/AdminRegister';
import AdminRecovery from './components/admin/AdminRecovery';
import ThemeEngine from './components/ThemeEngine';
import { GoogleGenAI } from '@google/genai';
import { Appointment, Service } from './types';
import { SpeedInsights } from "@vercel/speed-insights/react";

export enum View {
  CLIENT_BOOKING