export type HotelCategory = 'Villa' | 'Boutique' | 'Estate' | 'Heritage';

export interface TailorMadeHotel {
  id: string;
  destination: string;
  name: string;
  category: HotelCategory;
  pricePerRoomNight: number;
}

export interface TailorMadeVehicle {
  id: 'sedan' | 'suv' | 'van' | 'none';
  name: string;
  subtitle: string;
  pricePerDay: number;
}

export interface TailorMadeExtra {
  id: 'yala-drive' | 'kandy-ella-train' | 'village-cooking';
  name: string;
  description: string;
  pricePerPerson: number;
}

export const TAILOR_MADE_DESTINATIONS: string[] = [
  'Anuradhapura',
  'Colombo',
  'Dambulla',
  'Ella',
  'Galle',
  'Kandy',
  'Mirissa',
  'Nuwara Eliya',
  'Polonnaruwa',
  'Sigiriya',
  'Udawalawe',
  'Yala',
];

export const TAILOR_MADE_HOTELS: TailorMadeHotel[] = [
  { id: 'anu-manor', destination: 'Anuradhapura', name: 'Sacred City Manor', category: 'Heritage', pricePerRoomNight: 165 },
  { id: 'anu-lake', destination: 'Anuradhapura', name: 'Nuwara Wewa Sanctuary', category: 'Boutique', pricePerRoomNight: 140 },

  { id: 'cmb-residence', destination: 'Colombo', name: 'Colombo Heritage Residence', category: 'Heritage', pricePerRoomNight: 210 },
  { id: 'cmb-garden', destination: 'Colombo', name: 'Cinnamon Gardens House', category: 'Boutique', pricePerRoomNight: 175 },

  { id: 'dam-rock', destination: 'Dambulla', name: 'Kandalama Forest Pavilion', category: 'Boutique', pricePerRoomNight: 190 },
  { id: 'dam-villa', destination: 'Dambulla', name: 'Lotus Tank Villa', category: 'Villa', pricePerRoomNight: 240 },

  { id: 'ell-ridge', destination: 'Ella', name: 'Nine Arch Ridge Lodge', category: 'Boutique', pricePerRoomNight: 145 },
  { id: 'ell-cloud', destination: 'Ella', name: 'Cloud Forest Planter House', category: 'Estate', pricePerRoomNight: 220 },

  { id: 'gal-fort', destination: 'Galle', name: 'Fort Courtyard Mansion', category: 'Heritage', pricePerRoomNight: 250 },
  { id: 'gal-rampart', destination: 'Galle', name: 'Lighthouse Street House', category: 'Boutique', pricePerRoomNight: 185 },

  { id: 'kan-hillside', destination: 'Kandy', name: 'Hillside Heritage House', category: 'Boutique', pricePerRoomNight: 150 },
  { id: 'kan-lake', destination: 'Kandy', name: 'Kandy Lake Pavilion', category: 'Heritage', pricePerRoomNight: 205 },

  { id: 'mir-palm', destination: 'Mirissa', name: 'Palm Cove Villa', category: 'Villa', pricePerRoomNight: 270 },
  { id: 'mir-bay', destination: 'Mirissa', name: 'Welipitiya Bay House', category: 'Boutique', pricePerRoomNight: 160 },

  { id: 'nuw-bungalow', destination: 'Nuwara Eliya', name: 'Tea Planter’s Bungalow', category: 'Estate', pricePerRoomNight: 245 },
  { id: 'nuw-mist', destination: 'Nuwara Eliya', name: 'Highland Mist Cottage', category: 'Boutique', pricePerRoomNight: 155 },

  { id: 'pol-tank', destination: 'Polonnaruwa', name: 'Parakrama Lake Lodge', category: 'Boutique', pricePerRoomNight: 155 },
  { id: 'pol-pavilion', destination: 'Polonnaruwa', name: 'Ancient Kingdom Pavilion', category: 'Villa', pricePerRoomNight: 215 },

  { id: 'sig-water', destination: 'Sigiriya', name: 'Water Garden Villas', category: 'Villa', pricePerRoomNight: 260 },
  { id: 'sig-forest', destination: 'Sigiriya', name: 'Lion Rock Forest Lodge', category: 'Boutique', pricePerRoomNight: 170 },

  { id: 'uda-savanna', destination: 'Udawalawe', name: 'Savanna Tented Pavilion', category: 'Villa', pricePerRoomNight: 225 },
  { id: 'uda-river', destination: 'Udawalawe', name: 'Walawe River Camp', category: 'Boutique', pricePerRoomNight: 150 },

  { id: 'yal-leopard', destination: 'Yala', name: 'Leopard Country Tented Camp', category: 'Villa', pricePerRoomNight: 330 },
  { id: 'yal-dune', destination: 'Yala', name: 'Coastal Dune Safari Lodge', category: 'Boutique', pricePerRoomNight: 215 },
];

export const TAILOR_MADE_VEHICLES: TailorMadeVehicle[] = [
  { id: 'sedan', name: 'Premium sedan', subtitle: 'Up to 2 guests · Private chauffeur-guide', pricePerDay: 70 },
  { id: 'suv', name: 'SUV', subtitle: 'Up to 4 guests · Ideal for highlands & safaris', pricePerDay: 95 },
  { id: 'van', name: 'Luxury van', subtitle: 'Up to 7 guests · Extra legroom & luggage', pricePerDay: 120 },
  { id: 'none', name: 'No vehicle', subtitle: 'Accommodation & activities only', pricePerDay: 0 },
];

export const TAILOR_MADE_EXTRAS: TailorMadeExtra[] = [
  {
    id: 'yala-drive',
    name: 'Private game drive in Yala',
    description: 'Dedicated 4x4 safari jeep & senior tracker at dawn',
    pricePerPerson: 95,
  },
  {
    id: 'kandy-ella-train',
    name: 'Reserved seats, Kandy to Ella railway',
    description: 'First-class or observation carriage tickets secured ahead',
    pricePerPerson: 25,
  },
  {
    id: 'village-cooking',
    name: 'Village cooking lesson',
    description: 'Market visit and clay-pot heirloom curry lunch',
    pricePerPerson: 45,
  },
];

export interface TailorMadeDaySelection {
  day: number;
  destination: string;
  hotelId: string;
}

export interface TailorMadeEstimateInput {
  startDate?: string;
  days: number;
  adults: number;
  children: number;
  rooms: number;
  daySelections: TailorMadeDaySelection[];
  vehicleId: 'sedan' | 'suv' | 'van' | 'none';
  extraIds: string[];
  paymentOption: 'full' | 'advance';
}

export interface TailorMadeEstimateBreakdown {
  days: number;
  nights: number;
  adults: number;
  children: number;
  guests: number;
  rooms: number;
  accommodationTotal: number;
  vehicleTotal: number;
  extrasTotal: number;
  subtotal: number;
  bookingFee: number;
  totalAmount: number;
  advanceAmount: number;
  balanceOnArrival: number;
  amountDueNow: number;
  paymentOption: 'full' | 'advance';
  dayBreakdown: {
    day: number;
    destination: string;
    hotelName: string;
    category: string;
    ratePerRoomNight: number;
    nightTotal: number;
    isDeparture: boolean;
  }[];
  vehicleName: string;
  vehicleRatePerDay: number;
  selectedExtras: { id: string; name: string; pricePerPerson: number; total: number }[];
}

export const TailorMadeModel = {
  getOptions() {
    return {
      destinations: TAILOR_MADE_DESTINATIONS,
      hotels: TAILOR_MADE_HOTELS,
      vehicles: TAILOR_MADE_VEHICLES,
      extras: TAILOR_MADE_EXTRAS,
    };
  },

  calculateEstimate(input: TailorMadeEstimateInput): TailorMadeEstimateBreakdown {
    const days = Math.max(2, Math.min(21, Math.round(input.days || 5)));
    const nights = days - 1;
    const adults = Math.max(1, Math.round(input.adults || 2));
    const children = Math.max(0, Math.round(input.children || 0));
    const guests = adults + children;
    const rooms = Math.max(1, Math.round(input.rooms || 1));

    const dayBreakdown = Array.from({ length: days }, (_, idx) => {
      const dayNum = idx + 1;
      const isDeparture = dayNum === days;
      if (isDeparture) {
        return {
          day: dayNum,
          destination: 'Colombo Airport',
          hotelName: 'Departure day',
          category: 'Transfer',
          ratePerRoomNight: 0,
          nightTotal: 0,
          isDeparture: true,
        };
      }
      const sel = input.daySelections.find((d) => d.day === dayNum);
      const dest = sel?.destination || TAILOR_MADE_DESTINATIONS[idx % TAILOR_MADE_DESTINATIONS.length];
      if (sel?.hotelId === 'none') {
        return {
          day: dayNum,
          destination: dest,
          hotelName: 'No hotel — own arrangement',
          category: 'Own Stay',
          ratePerRoomNight: 0,
          nightTotal: 0,
          isDeparture: false,
        };
      }
      const hotel =
        TAILOR_MADE_HOTELS.find((h) => h.id === sel?.hotelId) ||
        TAILOR_MADE_HOTELS.find((h) => h.destination === dest) ||
        TAILOR_MADE_HOTELS[0];
      const nightTotal = hotel.pricePerRoomNight * rooms;
      return {
        day: dayNum,
        destination: hotel.destination,
        hotelName: hotel.name,
        category: hotel.category,
        ratePerRoomNight: hotel.pricePerRoomNight,
        nightTotal,
        isDeparture: false,
      };
    });

    const accommodationTotal = dayBreakdown.reduce((sum, d) => sum + d.nightTotal, 0);

    const vehicle =
      TAILOR_MADE_VEHICLES.find((v) => v.id === input.vehicleId) || TAILOR_MADE_VEHICLES[0];
    const vehicleTotal = vehicle.pricePerDay * days;

    const selectedExtras = TAILOR_MADE_EXTRAS.filter((ex) => input.extraIds.includes(ex.id)).map(
      (ex) => ({
        id: ex.id,
        name: ex.name,
        pricePerPerson: ex.pricePerPerson,
        total: ex.pricePerPerson * guests,
      })
    );
    const extrasTotal = selectedExtras.reduce((sum, ex) => sum + ex.total, 0);

    const subtotal = accommodationTotal + vehicleTotal + extrasTotal;
    const bookingFee = 0;
    const totalAmount = subtotal + bookingFee;
    const advanceAmount = Math.round(totalAmount * 0.5);
    const balanceOnArrival = totalAmount - advanceAmount;
    const paymentOption = input.paymentOption === 'advance' ? 'advance' : 'full';
    const amountDueNow = paymentOption === 'advance' ? advanceAmount : totalAmount;

    return {
      days,
      nights,
      adults,
      children,
      guests,
      rooms,
      accommodationTotal,
      vehicleTotal,
      extrasTotal,
      subtotal,
      bookingFee,
      totalAmount,
      advanceAmount,
      balanceOnArrival,
      amountDueNow,
      paymentOption,
      dayBreakdown,
      vehicleName: vehicle.name,
      vehicleRatePerDay: vehicle.pricePerDay,
      selectedExtras,
    };
  },
};
