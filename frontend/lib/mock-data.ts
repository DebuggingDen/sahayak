export type ServiceStatus = "Active" | "Draft" | "Paused";
export type BookingStatus = "Upcoming" | "Pending" | "Completed" | "Cancelled";

export type Service = {
  id: string;
  name: string;
  category: string;
  provider: string;
  providerBio: string;
  providerPhone: string;
  rating: number;
  reviews: number;
  price: number;
  duration: string;
  location: string;
  description: string;
  included: string[];
  availability: string[];
  status: ServiceStatus;
  createdAt: string;
  accent: string;
};

export type Booking = {
  id: string;
  serviceId: string;
  service: string;
  provider: string;
  customer: string;
  date: string;
  time: string;
  address: string;
  price: number;
  status: BookingStatus;
  notes: string;
};

export const categories = [
  "Cleaning",
  "Plumbing",
  "Electrical",
  "AC Repair",
  "Painting",
  "Appliance Repair",
  "Home Maintenance",
  "Other Services",
];

export const services: Service[] = [
  {
    id: "home-deep-clean",
    name: "Home Deep Cleaning",
    category: "Cleaning",
    provider: "BrightNest Services",
    providerBio: "A verified home-care team specializing in apartments and family homes.",
    providerPhone: "+91 98765 12001",
    rating: 4.9,
    reviews: 186,
    price: 1499,
    duration: "3-4 hours",
    location: "Indore",
    description:
      "Detailed room-by-room cleaning for kitchens, bathrooms, floors, furniture, and high-touch surfaces.",
    included: ["Kitchen and bathroom cleaning", "Floor scrubbing", "Dusting and surface wipe-down", "Basic supplies included"],
    availability: ["Today, 4:00 PM", "Tomorrow, 10:00 AM", "Saturday, 2:00 PM"],
    status: "Active",
    createdAt: "2026-08-18",
    accent: "bg-cyan-100 text-cyan-800",
  },
  {
    id: "pipe-leak-repair",
    name: "Pipe Leak Repair",
    category: "Plumbing",
    provider: "AquaFix Pros",
    providerBio: "Licensed plumbers for urgent leaks, fixtures, and preventive maintenance.",
    providerPhone: "+91 98765 12002",
    rating: 4.8,
    reviews: 142,
    price: 699,
    duration: "60-90 minutes",
    location: "Vijay Nagar",
    description:
      "Fast inspection and repair for common pipe leaks, sink connections, and bathroom fixtures.",
    included: ["Leak inspection", "Minor fitting repair", "Material estimate", "Post-repair check"],
    availability: ["Today, 6:30 PM", "Tomorrow, 9:00 AM", "Friday, 1:00 PM"],
    status: "Active",
    createdAt: "2026-08-21",
    accent: "bg-blue-100 text-blue-800",
  },
  {
    id: "switchboard-installation",
    name: "Switchboard Installation",
    category: "Electrical",
    provider: "VoltCare Electric",
    providerBio: "Certified electricians for safe wiring, fixtures, and panel upgrades.",
    providerPhone: "+91 98765 12003",
    rating: 4.7,
    reviews: 98,
    price: 899,
    duration: "1-2 hours",
    location: "Palasia",
    description:
      "Installation and replacement of switchboards, sockets, wiring points, and safety checks.",
    included: ["Switchboard installation", "Wiring safety check", "Socket testing", "Workmanship warranty"],
    availability: ["Tomorrow, 11:30 AM", "Friday, 5:00 PM", "Sunday, 12:00 PM"],
    status: "Active",
    createdAt: "2026-08-09",
    accent: "bg-amber-100 text-amber-800",
  },
  {
    id: "ac-service",
    name: "AC Service and Repair",
    category: "AC Repair",
    provider: "CoolAir Technicians",
    providerBio: "Experienced cooling specialists for split and window AC systems.",
    providerPhone: "+91 98765 12004",
    rating: 4.8,
    reviews: 211,
    price: 1099,
    duration: "90 minutes",
    location: "Rau",
    description:
      "Complete AC cleaning, gas-level check, filter service, and issue diagnosis.",
    included: ["Indoor unit cleaning", "Filter wash", "Cooling inspection", "Gas-level check"],
    availability: ["Today, 7:00 PM", "Thursday, 10:00 AM", "Sunday, 4:00 PM"],
    status: "Paused",
    createdAt: "2026-07-28",
    accent: "bg-teal-100 text-teal-800",
  },
  {
    id: "interior-painting",
    name: "Interior Painting",
    category: "Painting",
    provider: "PrimeCoat Studio",
    providerBio: "Neat residential painters with color guidance and transparent estimates.",
    providerPhone: "+91 98765 12005",
    rating: 4.6,
    reviews: 76,
    price: 2499,
    duration: "1 day",
    location: "Scheme 78",
    description:
      "Wall preparation, primer guidance, and smooth interior painting for one or more rooms.",
    included: ["Wall inspection", "Surface preparation", "One room painting", "Cleanup after work"],
    availability: ["Friday, 9:00 AM", "Saturday, 9:00 AM", "Monday, 9:00 AM"],
    status: "Draft",
    createdAt: "2026-08-29",
    accent: "bg-rose-100 text-rose-800",
  },
  {
    id: "washing-machine-repair",
    name: "Washing Machine Repair",
    category: "Appliance Repair",
    provider: "FixHub Appliances",
    providerBio: "Multi-brand appliance repair team with practical diagnostics.",
    providerPhone: "+91 98765 12006",
    rating: 4.7,
    reviews: 119,
    price: 799,
    duration: "60 minutes",
    location: "Bhawarkua",
    description:
      "Diagnosis and repair guidance for drainage, spinning, noise, and power issues.",
    included: ["Fault diagnosis", "Minor repair", "Spare-part estimate", "Function testing"],
    availability: ["Tomorrow, 2:30 PM", "Saturday, 11:00 AM", "Monday, 6:00 PM"],
    status: "Active",
    createdAt: "2026-08-12",
    accent: "bg-violet-100 text-violet-800",
  },
];

export const bookings: Booking[] = [
  {
    id: "BK-1024",
    serviceId: "home-deep-clean",
    service: "Home Deep Cleaning",
    provider: "BrightNest Services",
    customer: "Ananya Sharma",
    date: "2026-09-06",
    time: "10:00 AM",
    address: "Flat 402, Sunrise Residency, Indore",
    price: 1499,
    status: "Upcoming",
    notes: "Focus on kitchen cabinets and two bathrooms.",
  },
  {
    id: "BK-1025",
    serviceId: "pipe-leak-repair",
    service: "Pipe Leak Repair",
    provider: "AquaFix Pros",
    customer: "Rahul Verma",
    date: "2026-09-04",
    time: "6:30 PM",
    address: "21-B, Vijay Nagar, Indore",
    price: 699,
    status: "Pending",
    notes: "Leak under wash basin.",
  },
  {
    id: "BK-1019",
    serviceId: "switchboard-installation",
    service: "Switchboard Installation",
    provider: "VoltCare Electric",
    customer: "Meera Patel",
    date: "2026-08-28",
    time: "11:00 AM",
    address: "14, Palasia, Indore",
    price: 899,
    status: "Completed",
    notes: "Installed two modular switchboards.",
  },
  {
    id: "BK-1012",
    serviceId: "ac-service",
    service: "AC Service and Repair",
    provider: "CoolAir Technicians",
    customer: "Kabir Khan",
    date: "2026-08-20",
    time: "4:00 PM",
    address: "Rau Main Road, Indore",
    price: 1099,
    status: "Cancelled",
    notes: "Customer unavailable.",
  },
];

export function getService(id: string) {
  return services.find((service) => service.id === id);
}

export function getBooking(id: string) {
  return bookings.find((booking) => booking.id === id);
}

export function formatPrice(value: number) {
  return `Rs. ${value.toLocaleString("en-IN")}`;
}
