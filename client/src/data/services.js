import { Home, HeartPulse, GraduationCap, Receipt } from 'lucide-react'
import { images } from '@/lib/images'

export const serviceTabs = [
  { value: 'all', label: 'All' },
  { value: 'home', label: 'Home Services' },
  { value: 'health', label: 'Health Services' },
  { value: 'education', label: 'Education' },
  { value: 'bills', label: 'Bills & Utilities' },
]

export const categoryCards = [
  {
    value: 'home',
    icon: Home,
    title: 'Home Services',
    description: 'Plumbing, Cleaning...',
  },
  {
    value: 'health',
    icon: HeartPulse,
    title: 'Health Services',
    description: 'Doctor, Nursing...',
  },
  {
    value: 'education',
    icon: GraduationCap,
    title: 'Education',
    description: 'Tutors, Courses...',
  },
  {
    value: 'bills',
    icon: Receipt,
    title: 'Bills & Utilities',
    description: 'Electricity, Internet...',
  },
]

export const sortOptions = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
]

export const services = [
  {
    id: 'plumbing',
    title: 'Plumbing',
    category: 'home',
    description: 'Fix leaks & more',
    price: 1500,
    rating: 4.8,
    reviews: 1200,
    popular: true,
    image: images.plumber,
  },
  {
    id: 'electrician',
    title: 'Electrician',
    category: 'home',
    description: 'Wiring & repairs',
    price: 1300,
    rating: 4.8,
    reviews: 930,
    image: images.electrician,
  },
  {
    id: 'home-cleaning',
    title: 'Home Cleaning',
    category: 'home',
    description: 'Clean your home',
    price: 1800,
    rating: 4.7,
    reviews: 642,
    popular: true,
    image: images.cleaner,
  },
  {
    id: 'ac-repair',
    title: 'AC Repair',
    category: 'home',
    description: 'Service & gas refill',
    price: 2200,
    rating: 4.7,
    reviews: 720,
    image: images.acRepair,
  },
  {
    id: 'painting',
    title: 'Painting',
    category: 'home',
    description: 'Walls & interiors',
    price: 3000,
    rating: 4.6,
    reviews: 388,
    image: images.painter,
  },
  {
    id: 'appliance-repair',
    title: 'Appliance Repair',
    category: 'home',
    description: 'Washing machines & more',
    price: 1600,
    rating: 4.6,
    reviews: 296,
    image: images.washingMachine,
  },
  {
    id: 'geyser-service',
    title: 'Geyser Service',
    category: 'home',
    description: 'Install, repair & service',
    price: 1400,
    rating: 4.5,
    reviews: 214,
    image: images.waterHeater,
  },
  {
    id: 'handyman',
    title: 'Handyman',
    category: 'home',
    description: 'Small fixes, done right',
    price: 1000,
    rating: 4.6,
    reviews: 351,
    image: images.tools,
  },
  {
    id: 'doctor-appointment',
    title: 'Doctor Appointment',
    category: 'health',
    description: 'Consult a doctor',
    price: 1000,
    rating: 4.9,
    reviews: 856,
    popular: true,
    image: images.consultation,
  },
  {
    id: 'online-consultation',
    title: 'Online Consultation',
    category: 'health',
    description: 'See a doctor from home',
    price: 800,
    rating: 4.8,
    reviews: 540,
    image: images.doctor,
  },
  {
    id: 'lab-tests',
    title: 'Lab Tests at Home',
    category: 'health',
    description: 'Sample collection at your door',
    price: 1200,
    rating: 4.7,
    reviews: 402,
    image: images.lab,
  },
  {
    id: 'hospital-booking',
    title: 'Hospital Appointment',
    category: 'health',
    description: 'Skip the queue',
    price: 1500,
    rating: 4.6,
    reviews: 188,
    image: images.hospital,
  },
  {
    id: 'home-tutoring',
    title: 'Tutoring',
    category: 'education',
    description: 'Expert home tutors',
    price: 1200,
    rating: 4.9,
    reviews: 410,
    popular: true,
    image: images.tutoring,
  },
  {
    id: 'online-classes',
    title: 'Online Classes',
    category: 'education',
    description: 'Learn live from anywhere',
    price: 900,
    rating: 4.8,
    reviews: 366,
    image: images.onlineClass,
  },
  {
    id: 'exam-preparation',
    title: 'Exam Preparation',
    category: 'education',
    description: 'Matric, O/A Levels, university',
    price: 1500,
    rating: 4.7,
    reviews: 245,
    image: images.graduation,
  },
  {
    id: 'electricity-bills',
    title: 'Utility Bill Payment',
    category: 'bills',
    description: 'Electricity, gas & water',
    price: 50,
    rating: 4.8,
    reviews: 2100,
    image: images.bill,
  },
  {
    id: 'rent-payments',
    title: 'Rent Payments',
    category: 'bills',
    description: 'Pay rent on time',
    price: 100,
    rating: 4.6,
    reviews: 173,
    image: images.house,
  },
]

export const testimonials = [
  {
    quote:
      'I booked a plumber in the morning and the leak was fixed by afternoon. Tracking the provider on the way was a great touch.',
    name: 'Ayesha Khan',
    role: 'Customer',
    city: 'Karachi',
  },
  {
    quote:
      'Paying bills and booking my kids’ tutor from one wallet saves me so much time every month.',
    name: 'Usman Tariq',
    role: 'Customer',
    city: 'Lahore',
  },
  {
    quote:
      'As a provider, Sahulat sends me verified jobs near me and payments arrive on time. My bookings have doubled.',
    name: 'Ali Raza',
    role: 'Plumber',
    city: 'Islamabad',
  },
]

export const faqs = [
  {
    question: 'How do I book a service on Sahulat?',
    answer:
      'Search for the service you need, choose a verified provider, pick a time and confirm. You can pay from your Sahulat wallet or at the end of the job.',
  },
  {
    question: 'Are the providers verified?',
    answer:
      'Yes. Every provider goes through identity and skill checks before they can accept bookings, and you can see ratings from real customers.',
  },
  {
    question: 'Which cities does Sahulat cover?',
    answer:
      'We currently serve Karachi, Lahore and Islamabad, and we are adding more cities soon.',
  },
  {
    question: 'How can I become a service provider?',
    answer:
      'Create a provider account, complete your profile and set your availability. Once approved you can start receiving booking requests.',
  },
  {
    question: 'What if I am not happy with a service?',
    answer:
      'Contact our support team within 48 hours of the booking and we will work with you and the provider to make it right.',
  },
]
