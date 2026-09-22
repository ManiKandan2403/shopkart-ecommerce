import React, { useState } from 'react';
import { MapPin, Phone, Clock, Navigation, CheckCircle2, Search } from 'lucide-react';
import { estimateDeliveryForPincode } from '../utils/currency.ts';

interface StoreHub {
  id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  pincode: string;
  phone: string;
  hours: string;
  services: string[];
  lat: number;
  lng: number;
}

export const StoreLocator: React.FC = () => {
  const [pincodeQuery, setPincodeQuery] = useState('560001');
  const [selectedHub, setSelectedHub] = useState<string>('blr');

  const hubs: StoreHub[] = [
    {
      id: 'blr',
      name: 'ShopKart Flagship Experience Centre & Central Hub',
      city: 'Bengaluru',
      state: 'Karnataka',
      address: 'Plot 42, Outer Ring Road, Near Marathahalli Junction',
      pincode: '560103',
      phone: '+91 80 4912 8000',
      hours: '10:00 AM - 9:30 PM (All 7 Days)',
      services: ['Instant 2-Hour Pickup', 'Hands-on Device Demo', 'Tax Invoice Helpdesk', 'Same-Day Return Station'],
      lat: 12.9352,
      lng: 77.6946,
    },
    {
      id: 'mum',
      name: 'ShopKart Western Regional Hub & Lounge',
      city: 'Mumbai',
      state: 'Maharashtra',
      address: 'G-Block, Bandra Kurla Complex (BKC), Bandra East',
      pincode: '400051',
      phone: '+91 22 6123 9000',
      hours: '10:30 AM - 9:00 PM (All 7 Days)',
      services: ['Express Air Dispatch', 'Gold & Silk Authenticity Check', 'B2B GST Desk'],
      lat: 19.0657,
      lng: 72.8687,
    },
    {
      id: 'del',
      name: 'ShopKart Northern Mega Hub & Experience Store',
      city: 'New Delhi / NCR',
      state: 'Delhi',
      address: 'Cyber City, DLF Phase 2, Gurugram, NCR',
      pincode: '110001',
      phone: '+91 11 4050 7000',
      hours: '10:00 AM - 9:00 PM (All 7 Days)',
      services: ['Air Priority Hub', 'Live Wearable Fit Zone', 'On-the-spot Exchange'],
      lat: 28.6139,
      lng: 77.209,
    },
    {
      id: 'hyd',
      name: 'ShopKart Deccan Hub & Smart Warehouse',
      city: 'Hyderabad',
      state: 'Telangana',
      address: 'Mindspace IT Park, HITEC City, Madhapur',
      pincode: '500081',
      phone: '+91 40 4455 6600',
      hours: '10:00 AM - 8:30 PM (Mon-Sat)',
      services: ['Same-Day Metro Delivery', 'Tech Assistance', 'Pick & Go Locker'],
      lat: 17.4435,
      lng: 78.3772,
    },
    {
      id: 'kol',
      name: 'ShopKart Eastern Regional Fulfilment Center',
      city: 'Kolkata',
      state: 'West Bengal',
      address: 'Sector V, Salt Lake Electronics Complex',
      pincode: '700091',
      phone: '+91 33 2345 8800',
      hours: '10:00 AM - 8:00 PM (All 7 Days)',
      services: ['Handloom Verification Desk', 'Surface Logistics Hub'],
      lat: 22.5726,
      lng: 88.4312,
    },
  ];

  const deliveryResult = estimateDeliveryForPincode(pincodeQuery);
  const activeHub = hubs.find((h) => h.id === selectedHub) || hubs[0];

  return (
    <div className="max-w-7xl mx-auto my-8 px-4 sm:px-6 lg:px-8 space-y-6">
      <div className="pb-4 border-b border-neutral-200">
        <h1 className="text-2xl font-black text-neutral-900 tracking-tight font-sans flex items-center gap-2">
          <MapPin className="w-6 h-6 text-orange-600" />
          Store Locator & Regional Fulfilment Hubs
        </h1>
        <p className="text-xs text-neutral-500 font-medium">
          5 Pan-India Mega Hubs ensuring next-day delivery to over 19,000 Indian pincodes
        </p>
      </div>

      {/* Pincode Quick Distance & Delivery Estimator */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-orange-50 via-amber-50 to-neutral-50 border border-orange-200">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5 space-y-1">
            <span className="text-xs font-bold text-orange-700 uppercase tracking-wider">
              Pincode Transit Calculator
            </span>
            <h3 className="text-base font-black text-neutral-900">
              Check delivery turnaround for your location
            </h3>
            <p className="text-xs text-neutral-600">
              Enter your 6-digit Indian PIN to find the closest dispatch depot.
            </p>
          </div>

          <div className="md:col-span-7 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={pincodeQuery}
                onChange={(e) => setPincodeQuery(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter 6-digit Pincode (e.g. 560001)"
                className="w-full pl-10 pr-3 py-2.5 bg-white border border-neutral-300 rounded-xl text-xs font-mono font-bold text-neutral-900 focus:outline-hidden focus:border-orange-500"
              />
            </div>
            <div className="p-3 bg-white rounded-xl border border-orange-200 text-xs flex-1 flex flex-col justify-center">
              <span className="text-[10px] text-neutral-500">Destination Detected:</span>
              <span className="font-bold text-neutral-900">
                {deliveryResult.city}, {deliveryResult.state}
              </span>
              <span className="text-[11px] text-emerald-700 font-semibold">
                Estimated Transit: {deliveryResult.deliveryDays} business {deliveryResult.deliveryDays === 1 ? 'day' : 'days'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Hubs Grid & Selected Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Hubs List */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-xs font-black uppercase tracking-wider text-neutral-500">
            Regional Warehouses & Experience Centers
          </h3>
          {hubs.map((hub) => (
            <div
              key={hub.id}
              onClick={() => setSelectedHub(hub.id)}
              className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                selectedHub === hub.id
                  ? 'border-orange-600 bg-white shadow-md'
                  : 'border-neutral-200 bg-neutral-50/70 hover:bg-white hover:border-neutral-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-black text-neutral-900">{hub.city} Hub</span>
                <span className="text-[10px] bg-neutral-200 text-neutral-800 font-mono px-2 py-0.5 rounded-md">
                  PIN: {hub.pincode}
                </span>
              </div>
              <p className="text-xs text-neutral-600 line-clamp-1">{hub.name}</p>
              <p className="text-[11px] text-neutral-400 mt-1">{hub.address}</p>
            </div>
          ))}
        </div>

        {/* Right: Active Hub Detailed View */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-neutral-200 p-6 shadow-xs space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-bold text-orange-600 uppercase tracking-widest block mb-1">
                {activeHub.state} Operations
              </span>
              <h2 className="text-xl font-black text-neutral-900">{activeHub.name}</h2>
              <p className="text-xs text-neutral-500 mt-1">{activeHub.address}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600 shrink-0">
              <Navigation className="w-6 h-6" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
              <span className="text-neutral-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-neutral-400" />
                Operating Hours:
              </span>
              <p className="font-bold text-neutral-900">{activeHub.hours}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
              <span className="text-neutral-500 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-neutral-400" />
                Customer Support:
              </span>
              <p className="font-bold text-neutral-900 font-mono">{activeHub.phone}</p>
            </div>
          </div>

          {/* Available Hub Services */}
          <div>
            <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider mb-2.5">
              Available Hub Services
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {activeHub.services.map((srv, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-neutral-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{srv}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Map Visual Representation */}
          <div className="p-6 rounded-2xl bg-neutral-900 text-white relative overflow-hidden flex flex-col items-center justify-center text-center space-y-2 min-h-[160px]">
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#ff6b00_1px,transparent_1px)] [background-size:16px_16px]" />
            <MapPin className="w-8 h-8 text-orange-500 animate-bounce relative z-10" />
            <p className="text-sm font-bold relative z-10">{activeHub.city} Regional Distribution Depot</p>
            <p className="text-xs text-neutral-400 font-mono relative z-10">
              Coordinates: {activeHub.lat}° N, {activeHub.lng}° E • BlueDart Air Carrier Active
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
