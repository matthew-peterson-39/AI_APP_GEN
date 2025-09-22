import { AppIdea } from '../types/AppIdea';

export const mockAppIdeas: AppIdea[] = [
  {
    "name": "QR Menu Price Tracker",
    "problem": "Restaurants are increasingly using QR code menus with dynamic pricing, making it impossible for customers to compare prices across venues or track price changes over time. Food delivery apps don't capture the real dine-in prices, and customers often feel surprised by costs when dining out.",
    "solution": "A web app where users can scan QR menus to automatically extract and save price data in a searchable database. Track price changes over time, compare similar dishes across nearby restaurants, and get alerts when favorite items go on sale. Include features for dietary filters, price history charts, and local restaurant price rankings."
  },
  {
    "name": "Meeting Burnout Calculator",
    "problem": "Remote workers and office employees are suffering from meeting fatigue but lack concrete data to justify reducing meetings to management. There's no easy way to quantify the true cost and productivity impact of excessive meetings on teams.",
    "solution": "Connect to calendar APIs to analyze meeting patterns and calculate 'meeting debt' - showing time spent in meetings vs. actual work time, cost per meeting based on attendee salaries, and productivity scores. Generate beautiful reports showing meeting overload impact and suggestions for optimization. Help users build data-driven cases for meeting-free time blocks."
  },
  {
    "name": "Subscription Cancellation Assistant",
    "problem": "Canceling subscriptions is deliberately made difficult by companies using dark patterns, confusing processes, and hard-to-find cancellation methods. People waste hundreds of dollars annually on subscriptions they forgot about or couldn't easily cancel.",
    "solution": "A database of step-by-step cancellation guides for thousands of services, updated in real-time by a community. Include direct links to cancellation pages, phone numbers, required information, and time estimates. Offer email templates and calendar reminders for trial endings. Track success rates and warn about particularly difficult cancellations."
  },
  {
    "name": "Parking Spot Memory App",
    "problem": "In urban areas and large venues, people frequently forget where they parked, leading to stress, wasted time, and sometimes parking fines. Existing solutions are too complex or don't account for multi-level garages, street parking restrictions, and time limits.",
    "solution": "One-tap parking spot saving with GPS location, photo capture, and automatic time tracking. Smart notifications for meter expiration, street cleaning schedules, and garage closing times. Include features for multi-level garage navigation, sharing location with family, and integration with popular maps apps for easy navigation back to the car."
  },
  {
    "name": "Font Pair Validator",
    "problem": "Designers and developers spend excessive time testing font combinations for readability, accessibility, and aesthetic appeal. There's no quick way to validate if font pairings meet WCAG guidelines or work well across different devices and contexts.",
    "solution": "Upload or select two fonts and instantly see them paired in various contexts (headlines, body text, buttons) with real content. Automatic accessibility scoring, readability analysis, and device preview. Include a database of proven font pairs, the ability to test with user-uploaded content, and export options for design systems and style guides."
  }
];